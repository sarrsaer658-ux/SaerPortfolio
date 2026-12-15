"use client";

import { useState } from "react";
import { ProjectLinkIcon } from "@/components/project-link-icon";
import { adminCopy } from "@/components/admin/admin-copy";
import { useLocale } from "@/components/locale-provider";
import type { PortfolioProjectLink, ProjectLinkType } from "@/lib/portfolio-types";

type ProjectLinkDraft = {
  id?: string;
  clientKey: string;
  label: string;
  link_type: ProjectLinkType;
  url: string;
};

type DefaultPrototypeLink = {
  id: string;
  label: string;
  link_type: "prototype";
  url: string;
};

const linkTypes: ProjectLinkType[] = ["website", "figma", "prototype", "github", "drive", "other"];

function newClientKey() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function ProjectLinksEditor({
  links,
  enabled,
  defaultPrototypeLink,
}: {
  links: PortfolioProjectLink[];
  enabled: boolean;
  defaultPrototypeLink?: DefaultPrototypeLink;
}) {
  const { locale } = useLocale();
  const copy = adminCopy[locale];
  const [items, setItems] = useState<ProjectLinkDraft[]>(() => {
    const savedItems = links.map((link) => ({
      id: link.id,
      clientKey: link.id,
      label: link.label,
      link_type: link.link_type,
      url: link.url,
    }));
    if (!defaultPrototypeLink || links.some((link) => link.link_type === "prototype")) return savedItems;
    return [...savedItems, {
      clientKey: defaultPrototypeLink.id,
      label: defaultPrototypeLink.label,
      link_type: defaultPrototypeLink.link_type,
      url: defaultPrototypeLink.url,
    }];
  });

  function updateItem(clientKey: string, field: "label" | "link_type" | "url", value: string) {
    setItems((current) => current.map((item) => item.clientKey === clientKey ? {
      ...item,
      [field]: value,
    } : item));
  }

  return (
    <section className="admin-project-links admin-field-full" aria-labelledby="project-links-title">
      <div className="admin-project-links-heading">
        <div>
          <h3 id="project-links-title">{copy.projectLinksTitle}</h3>
          <p>{copy.projectLinksIntro}</p>
        </div>
        {enabled && (
          <button
            className="admin-button admin-button-small"
            type="button"
            disabled={items.length >= 12}
            onClick={() => setItems((current) => [...current, {
              clientKey: newClientKey(),
              label: "",
              link_type: "website",
              url: "",
            }])}
          >
            <span aria-hidden="true">＋</span> {copy.addProjectLink}
          </button>
        )}
      </div>

      {!enabled ? (
        <p className="admin-project-links-notice" role="status">{copy.projectLinksPending}</p>
      ) : (
        <>
          <input
            type="hidden"
            name="project_links_json"
            value={JSON.stringify(items.map((item, index) => ({ ...(item.id ? { id: item.id } : {}), label: item.label, link_type: item.link_type, url: item.url, display_order: index })))}
          />
          {items.length === 0 ? (
            <p className="admin-project-links-empty">{copy.noProjectLinks}</p>
          ) : (
            <div className="admin-project-link-list">
              {items.map((item, index) => (
                <article className="admin-project-link-card" key={item.clientKey}>
                  <div className="admin-project-link-card-top">
                    <span className="admin-project-link-icon"><ProjectLinkIcon type={item.link_type} /></span>
                    <span className="admin-project-link-number">{String(index + 1).padStart(2, "0")}</span>
                    <button
                      className="admin-project-link-remove"
                      type="button"
                      aria-label={`${copy.removeProjectLink} ${item.label || index + 1}`}
                      onClick={() => setItems((current) => current.filter((entry) => entry.clientKey !== item.clientKey))}
                    >
                      <span aria-hidden="true">×</span> {copy.removeProjectLink}
                    </button>
                  </div>
                  <div className="admin-project-link-fields">
                    <label className="admin-field">
                      <span>{copy.projectLinkLabel}</span>
                      <input
                        value={item.label}
                        onChange={(event) => updateItem(item.clientKey, "label", event.target.value)}
                        maxLength={120}
                        placeholder={copy.projectLinkLabelPlaceholder}
                      />
                    </label>
                    <label className="admin-field">
                      <span>{copy.projectLinkType}</span>
                      <select
                        value={item.link_type}
                        onChange={(event) => updateItem(item.clientKey, "link_type", event.target.value as ProjectLinkType)}
                      >
                        {linkTypes.map((type) => <option key={type} value={type}>{copy.projectLinkTypes[type]}</option>)}
                      </select>
                    </label>
                    <label className="admin-field admin-project-link-url">
                      <span>{copy.projectLinkUrl}</span>
                      <input
                        type="url"
                        value={item.url}
                        onChange={(event) => updateItem(item.clientKey, "url", event.target.value)}
                        maxLength={2048}
                        placeholder="https://"
                      />
                    </label>
                  </div>
                </article>
              ))}
            </div>
          )}
          <p className="admin-help">{copy.projectLinksHelp}</p>
        </>
      )}
    </section>
  );
}
