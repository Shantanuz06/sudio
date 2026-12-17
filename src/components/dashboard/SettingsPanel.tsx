import { useEffect, useState } from 'react'
import type React from 'react'
import { api } from '../../app/api'
import type { MediaAsset } from '../../../shared/project'
import type {
  AppSettingsInput,
  PublicAppSettings,
  PublishTemplate,
  SenderNumber,
} from '../../../shared/settings'

const newId = (): string =>
  globalThis.crypto?.randomUUID?.() ?? `draft-${Math.random().toString(36).slice(2)}`

const emptyTemplate = (): PublishTemplate => {
  const now = new Date().toISOString()
  return {
    id: newId(),
    name: '',
    language: 'en',
    body: '',
    createdAt: now,
    updatedAt: now,
  }
}

const emptySender = (): SenderNumber => {
  const now = new Date().toISOString()
  return { id: newId(), label: '', phone: '', createdAt: now, updatedAt: now }
}

export const SettingsPanel: React.FC = () => {
  const [settings, setSettings] = useState<PublicAppSettings | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [sitePassword, setSitePassword] = useState('')
  const [commonImages, setCommonImages] = useState<MediaAsset[]>([])

  useEffect(() => {
    let cancelled = false
    api
      .getSettings()
      .then((loaded) => {
        if (!cancelled) {
          setSettings(loaded)
          setLoading(false)
        }
      })
      .catch((loadError) => {
        if (!cancelled) {
          setError(loadError instanceof Error ? loadError.message : 'Could not load settings.')
          setLoading(false)
        }
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    api
      .listCommonMedia()
      .then((loaded) => {
        if (!cancelled) {
          setCommonImages(loaded.filter((media) => media.kind === 'image'))
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCommonImages([])
        }
      })
    return () => {
      cancelled = true
    }
  }, [])

  const update = (patch: Partial<PublicAppSettings>) => {
    setSettings((current) => (current ? { ...current, ...patch } : current))
  }

  const updateTemplate = (id: string, patch: Partial<PublishTemplate>) => {
    setSettings((current) =>
      current
        ? {
            ...current,
            templates: current.templates.map((template) =>
              template.id === id ? { ...template, ...patch } : template,
            ),
          }
        : current,
    )
  }

  const updateSender = (id: string, patch: Partial<SenderNumber>) => {
    setSettings((current) =>
      current
        ? {
            ...current,
            senderNumbers: current.senderNumbers.map((sender) =>
              sender.id === id ? { ...sender, ...patch } : sender,
            ),
          }
        : current,
    )
  }

  const persist = async (overrides: Partial<AppSettingsInput> = {}): Promise<void> => {
    if (!settings) {
      return
    }
    setSaving(true)
    setError(null)
    setNotice(null)
    const input: AppSettingsInput = {
      templates: settings.templates.map((template) => ({
        id: template.id,
        name: template.name,
        language: template.language,
        body: template.body,
      })),
      senderNumbers: settings.senderNumbers.map((sender) => ({
        id: sender.id,
        label: sender.label,
        phone: sender.phone,
      })),
      defaultTemplateId: settings.defaultTemplateId ?? null,
      defaultSenderId: settings.defaultSenderId ?? null,
      defaultLogoMediaId: settings.defaultLogoMediaId ?? null,
      countryCode: settings.countryCode,
      ...(sitePassword.trim() ? { sitePassword: sitePassword.trim() } : {}),
      ...overrides,
    }
    try {
      const saved = await api.saveSettings(input)
      setSettings(saved)
      setSitePassword('')
      setNotice(overrides.sitePassword === null ? 'Site password removed.' : 'Settings saved.')
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Could not save settings.')
    } finally {
      setSaving(false)
    }
  }

  const removePassword = () => {
    if (
      !window.confirm(
        'Remove the site password? The site will be open to anyone with the link until you set one again.',
      )
    ) {
      return
    }
    void persist({ sitePassword: null })
  }

  if (loading) {
    return (
      <section className="panel create-panel">
        <p className="empty">Loading settings...</p>
      </section>
    )
  }

  if (!settings) {
    return (
      <section className="panel create-panel">
        <p className="inline-error">{error ?? 'Could not load settings.'}</p>
      </section>
    )
  }

  return (
    <div className="settings-grid">
      <section className="panel settings-panel">
        <div className="panel-heading">
          <div>
            <h1>Publish templates</h1>
            <p>Reusable WhatsApp templates available in every project.</p>
          </div>
          <button
            type="button"
            className="btn small ghost"
            onClick={() =>
              update({
                templates: [...settings.templates, emptyTemplate()],
              })
            }
          >
            Add template
          </button>
        </div>

        <div className="settings-list">
          {settings.templates.map((template) => (
            <article key={template.id} className="settings-item">
              <div className="field-grid">
                <label className="field">
                  <span className="field-label">Template name</span>
                  <input
                    value={template.name}
                    onChange={(event) => updateTemplate(template.id, { name: event.target.value })}
                    placeholder="videos_sender"
                  />
                </label>
                <label className="field">
                  <span className="field-label">Language</span>
                  <input
                    value={template.language}
                    onChange={(event) =>
                      updateTemplate(template.id, { language: event.target.value })
                    }
                    placeholder="en"
                  />
                </label>
                <label className="field field-wide">
                  <span className="field-label">Default body text</span>
                  <input
                    value={template.body}
                    onChange={(event) => updateTemplate(template.id, { body: event.target.value })}
                    placeholder="Template body placeholder"
                  />
                </label>
              </div>
              <div className="settings-item-actions">
                <label className="settings-radio">
                  <input
                    type="radio"
                    name="default-template"
                    checked={settings.defaultTemplateId === template.id}
                    onChange={() => update({ defaultTemplateId: template.id })}
                  />
                  Default template
                </label>
                <button
                  type="button"
                  className="btn small danger"
                  disabled={settings.templates.length <= 1}
                  onClick={() =>
                    update({
                      templates: settings.templates.filter((item) => item.id !== template.id),
                    })
                  }
                >
                  Remove
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="panel settings-panel">
        <div className="panel-heading">
          <div>
            <h1>Sender numbers</h1>
            <p>WhatsApp numbers used to send videos. The default is picked automatically.</p>
          </div>
          <button
            type="button"
            className="btn small ghost"
            onClick={() =>
              update({
                senderNumbers: [...settings.senderNumbers, emptySender()],
              })
            }
          >
            Add number
          </button>
        </div>

        <div className="settings-list">
          {settings.senderNumbers.length === 0 ? (
            <p className="empty">No sender numbers yet. Add the WhatsApp sender number(s).</p>
          ) : (
            settings.senderNumbers.map((sender) => (
              <article key={sender.id} className="settings-item">
                <div className="field-grid">
                  <label className="field">
                    <span className="field-label">Label</span>
                    <input
                      value={sender.label}
                      onChange={(event) => updateSender(sender.id, { label: event.target.value })}
                      placeholder="Main sender"
                    />
                  </label>
                  <label className="field">
                    <span className="field-label">Mobile number</span>
                    <input
                      value={sender.phone}
                      onChange={(event) => updateSender(sender.id, { phone: event.target.value })}
                      placeholder="+919999999999"
                    />
                  </label>
                </div>
                <div className="settings-item-actions">
                  <label className="settings-radio">
                    <input
                      type="radio"
                      name="default-sender"
                      checked={settings.defaultSenderId === sender.id}
                      onChange={() => update({ defaultSenderId: sender.id })}
                    />
                    Default sender
                  </label>
                  <button
                    type="button"
                    className="btn small danger"
                    onClick={() =>
                      update({
                        senderNumbers: settings.senderNumbers.filter(
                          (item) => item.id !== sender.id,
                        ),
                      })
                    }
                  >
                    Remove
                  </button>
                </div>
              </article>
            ))
          )}
        </div>
      </section>

      <section className="panel settings-panel">
        <div className="panel-heading">
          <div>
            <h1>Start · Segment · Tail defaults</h1>
            <p>Applied only when creating new Start · Segment · Tail projects.</p>
          </div>
        </div>

        <label className="field">
          <span className="field-label">Default logo</span>
          <select
            value={settings.defaultLogoMediaId ?? ''}
            onChange={(event) =>
              update({ defaultLogoMediaId: event.target.value || undefined })
            }
          >
            <option value="">No default logo</option>
            {settings.defaultLogoMediaId &&
            !commonImages.some((image) => image.id === settings.defaultLogoMediaId) ? (
              <option value={settings.defaultLogoMediaId}>
                Unavailable image
              </option>
            ) : null}
            {commonImages.map((image) => (
              <option key={image.id} value={image.id}>
                {image.fileName}
              </option>
            ))}
          </select>
          <span className="field-hint">
            Choose an image from Common media. It is copied into each newly created project.
          </span>
        </label>
      </section>

      <section className="panel settings-panel">
        <div className="panel-heading">
          <div>
            <h1>Site access</h1>
            <p>
              {settings.hasMasterPassword
                ? 'The master password from .env can always sign in.'
                : 'No master password is set in .env. Set MASTER_PASSWORD there for recovery.'}
            </p>
          </div>
          <span className={`save-status ${settings.hasSitePassword ? 'saved' : 'dirty'}`}>
            {settings.hasSitePassword ? 'Password set' : 'No site password'}
          </span>
        </div>

        <div className="field-grid">
          <label className="field">
            <span className="field-label">Site password</span>
            <input
              type="password"
              value={sitePassword}
              onChange={(event) => setSitePassword(event.target.value)}
              placeholder="Leave blank to keep the current password"
              autoComplete="new-password"
            />
          </label>
          <label className="field">
            <span className="field-label">Default country code</span>
            <input
              value={settings.countryCode}
              onChange={(event) => update({ countryCode: event.target.value })}
              placeholder="91"
            />
          </label>
        </div>
        <div className="settings-item-actions">
          <span className="field-hint">
            Used when normalizing new mobile numbers without a country prefix.
          </span>
          {settings.hasSitePassword ? (
            <button type="button" className="btn small danger" onClick={removePassword}>
              Remove site password
            </button>
          ) : null}
        </div>
      </section>

      <div className="settings-footer">
        {error ? <p className="inline-error">{error}</p> : null}
        {notice ? <p className="inline-notice">{notice}</p> : null}
        <button
          type="button"
          className="btn primary"
          onClick={() => void persist()}
          disabled={saving}
        >
          {saving ? 'Saving...' : 'Save settings'}
        </button>
      </div>
    </div>
  )
}
