import React, { useState, useCallback, useMemo } from 'react';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface MetaInputs {
  title: string;
  description: string;
  url: string;
  ogImage: string;
  siteName: string;
  twitterHandle: string;
  themeColor: string;
  faviconUrl: string;
}

type SchemaType = 'Organization' | 'Article' | 'Product';

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function domainFromUrl(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url.replace(/^https?:\/\//, '').split('/')[0] || 'example.com';
  }
}

function pathFromUrl(url: string): string {
  try {
    const u = new URL(url);
    return u.hostname + u.pathname;
  } catch {
    return url.replace(/^https?:\/\//, '') || 'example.com';
  }
}

function truncate(str: string, max: number): string {
  if (str.length <= max) return str;
  return str.slice(0, max - 1) + '\u2026';
}

/* ------------------------------------------------------------------ */
/*  Character Counter                                                  */
/* ------------------------------------------------------------------ */

function CharCount({ value, warn, max, label }: { value: string; warn: number; max: number; label: string }) {
  const len = value.length;
  const over = len > warn;
  return (
    <div className="flex items-center justify-between text-[11px]">
      <span className="text-neutral-500">{label}</span>
      <span className={over ? 'font-medium text-orange-400' : 'text-neutral-500'}>
        {len}/{max}{over && ' — may be truncated'}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Input Field                                                        */
/* ------------------------------------------------------------------ */

function Field({
  label,
  name,
  value,
  onChange,
  placeholder,
  textarea,
  charCount,
}: {
  label: string;
  name: keyof MetaInputs;
  value: string;
  onChange: (name: keyof MetaInputs, value: string) => void;
  placeholder?: string;
  textarea?: boolean;
  charCount?: { warn: number; max: number };
}) {
  const base =
    'w-full rounded-lg border border-neutral-700/60 bg-neutral-900/80 px-3 py-2 text-sm text-white placeholder-neutral-500 outline-none transition focus:border-violet-500/60 focus:ring-1 focus:ring-violet-500/30';

  return (
    <div className="space-y-1.5">
      <label className="block text-[12px] font-medium text-neutral-300">{label}</label>
      {textarea ? (
        <textarea
          rows={3}
          className={`${base} resize-none`}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(name, e.target.value)}
        />
      ) : (
        <input
          type="text"
          className={base}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(name, e.target.value)}
        />
      )}
      {charCount && <CharCount value={value} warn={charCount.warn} max={charCount.max} label={label} />}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Google Preview                                                     */
/* ------------------------------------------------------------------ */

function GooglePreview({ inputs }: { inputs: MetaInputs }) {
  const title = inputs.title || 'Page Title';
  const desc = inputs.description || 'A description of the page will appear here, showing how your content looks in Google search results.';
  const displayUrl = inputs.url ? pathFromUrl(inputs.url) : 'example.com';
  const favicon = inputs.faviconUrl || '';

  return (
    <PreviewCard title="Google Search" icon={<GoogleIcon />}>
      <div className="rounded-xl bg-white p-4 shadow-sm">
        <div className="flex items-center gap-2.5">
          {favicon ? (
            <img src={favicon} alt="" className="h-[26px] w-[26px] rounded-full" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
          ) : (
            <div className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-gray-100 text-[11px] font-bold text-gray-500">
              {(inputs.siteName || title).charAt(0).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <div className="truncate text-[14px] leading-tight text-neutral-900">{inputs.siteName || domainFromUrl(inputs.url || '')}</div>
            <div className="truncate text-[12px] leading-tight text-neutral-500">{displayUrl}</div>
          </div>
        </div>
        <h3 className="mt-2 text-[20px] leading-[1.3] font-normal text-[#1a0dab] hover:underline cursor-pointer">
          {truncate(title, 70)}
        </h3>
        <p className="mt-1 text-[14px] leading-[1.58] text-[#4d5156]">
          {truncate(desc, 160)}
        </p>
      </div>
    </PreviewCard>
  );
}

/* ------------------------------------------------------------------ */
/*  Twitter/X Preview                                                  */
/* ------------------------------------------------------------------ */

function TwitterPreview({ inputs }: { inputs: MetaInputs }) {
  const title = inputs.title || 'Page Title';
  const desc = inputs.description || 'Description of the page...';
  const domain = inputs.url ? domainFromUrl(inputs.url) : 'example.com';

  return (
    <PreviewCard title="Twitter / X" icon={<TwitterIcon />}>
      <div className="overflow-hidden rounded-2xl border border-[#2f3336] bg-black">
        {inputs.ogImage ? (
          <div className="relative aspect-[1.91/1] w-full bg-neutral-800">
            <img src={inputs.ogImage} alt="" className="h-full w-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
          </div>
        ) : (
          <div className="flex aspect-[1.91/1] w-full items-center justify-center bg-neutral-800">
            <svg className="h-12 w-12 text-neutral-600" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0 0 22.5 18.75V5.25A2.25 2.25 0 0 0 20.25 3H3.75A2.25 2.25 0 0 0 1.5 5.25v13.5A2.25 2.25 0 0 0 3.75 21Z" />
            </svg>
          </div>
        )}
        <div className="border-t border-[#2f3336] px-3 py-2.5">
          <div className="truncate text-[13px] text-[#71767b]">{domain}</div>
          <div className="mt-0.5 truncate text-[15px] font-normal text-[#e7e9ea]">{truncate(title, 70)}</div>
          <div className="mt-0.5 line-clamp-2 text-[13px] leading-[1.4] text-[#71767b]">{truncate(desc, 200)}</div>
        </div>
      </div>
    </PreviewCard>
  );
}

/* ------------------------------------------------------------------ */
/*  Facebook / LinkedIn Preview                                        */
/* ------------------------------------------------------------------ */

function FacebookPreview({ inputs }: { inputs: MetaInputs }) {
  const title = inputs.title || 'Page Title';
  const desc = inputs.description || 'Description of the page...';
  const domain = inputs.url ? domainFromUrl(inputs.url).toUpperCase() : 'EXAMPLE.COM';

  return (
    <PreviewCard title="Facebook / LinkedIn" icon={<FacebookIcon />}>
      <div className="overflow-hidden rounded-lg border border-[#3a3b3c] bg-[#242526]">
        {inputs.ogImage ? (
          <div className="relative aspect-[1.91/1] w-full bg-neutral-800">
            <img src={inputs.ogImage} alt="" className="h-full w-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
          </div>
        ) : (
          <div className="flex aspect-[1.91/1] w-full items-center justify-center bg-[#3a3b3c]">
            <svg className="h-12 w-12 text-neutral-500" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0 0 22.5 18.75V5.25A2.25 2.25 0 0 0 20.25 3H3.75A2.25 2.25 0 0 0 1.5 5.25v13.5A2.25 2.25 0 0 0 3.75 21Z" />
            </svg>
          </div>
        )}
        <div className="border-t border-[#3a3b3c] px-3 py-2.5">
          <div className="text-[12px] font-normal uppercase tracking-wide text-[#b0b3b8]">{domain}</div>
          <div className="mt-1 truncate text-[16px] font-semibold leading-tight text-[#e4e6eb]">{truncate(title, 65)}</div>
          <div className="mt-0.5 line-clamp-1 text-[14px] text-[#b0b3b8]">{truncate(desc, 110)}</div>
        </div>
      </div>
    </PreviewCard>
  );
}

/* ------------------------------------------------------------------ */
/*  Slack Preview                                                      */
/* ------------------------------------------------------------------ */

function SlackPreview({ inputs }: { inputs: MetaInputs }) {
  const title = inputs.title || 'Page Title';
  const desc = inputs.description || 'Description of the page will appear here.';
  const site = inputs.siteName || domainFromUrl(inputs.url || 'example.com');

  return (
    <PreviewCard title="Slack" icon={<SlackIcon />}>
      <div className="rounded-lg bg-[#1a1d21] p-3">
        <div className="flex gap-0">
          {/* Purple left bar */}
          <div className="w-[3px] shrink-0 rounded-full bg-[#6b6fc0]" />
          <div className="min-w-0 pl-3">
            <div className="flex items-center gap-1.5">
              {inputs.faviconUrl && (
                <img src={inputs.faviconUrl} alt="" className="h-4 w-4 rounded" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
              )}
              <span className="text-[13px] font-bold text-[#d1d2d3]">{site}</span>
            </div>
            <a className="mt-1 block text-[15px] font-bold text-[#1d9bd1] hover:underline cursor-pointer">
              {truncate(title, 70)}
            </a>
            <p className="mt-0.5 text-[13px] leading-[1.46] text-[#d1d2d3]">{truncate(desc, 150)}</p>
            {inputs.ogImage && (
              <div className="mt-2 overflow-hidden rounded">
                <img src={inputs.ogImage} alt="" className="max-h-[200px] w-auto rounded object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
              </div>
            )}
          </div>
        </div>
      </div>
    </PreviewCard>
  );
}

/* ------------------------------------------------------------------ */
/*  Preview Card Wrapper                                               */
/* ------------------------------------------------------------------ */

function PreviewCard({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        {icon}
        <h3 className="text-[13px] font-semibold text-neutral-300">{title}</h3>
      </div>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Platform Icons                                                     */
/* ------------------------------------------------------------------ */

function GoogleIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}

function TwitterIcon() {
  return (
    <svg className="h-4 w-4 text-white" viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="#1877F2">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}

function SlackIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24">
      <path d="M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523A2.528 2.528 0 0 1 0 15.165a2.527 2.527 0 0 1 2.522-2.52h2.52v2.52zm1.271 0a2.527 2.527 0 0 1 2.521-2.52 2.527 2.527 0 0 1 2.521 2.52v6.313A2.528 2.528 0 0 1 8.834 24a2.528 2.528 0 0 1-2.521-2.522v-6.313z" fill="#E01E5A" />
      <path d="M8.834 5.042a2.528 2.528 0 0 1-2.521-2.52A2.528 2.528 0 0 1 8.834 0a2.528 2.528 0 0 1 2.521 2.522v2.52H8.834zm0 1.271a2.528 2.528 0 0 1 2.521 2.521 2.528 2.528 0 0 1-2.521 2.521H2.522A2.528 2.528 0 0 1 0 8.834a2.528 2.528 0 0 1 2.522-2.521h6.312z" fill="#36C5F0" />
      <path d="M18.956 8.834a2.528 2.528 0 0 1 2.522-2.521A2.528 2.528 0 0 1 24 8.834a2.528 2.528 0 0 1-2.522 2.521h-2.522V8.834zm-1.271 0a2.528 2.528 0 0 1-2.52 2.521 2.528 2.528 0 0 1-2.521-2.521V2.522A2.528 2.528 0 0 1 15.165 0a2.528 2.528 0 0 1 2.52 2.522v6.312z" fill="#2EB67D" />
      <path d="M15.165 18.956a2.528 2.528 0 0 1 2.52 2.522A2.528 2.528 0 0 1 15.165 24a2.528 2.528 0 0 1-2.521-2.522v-2.522h2.521zm0-1.271a2.528 2.528 0 0 1-2.521-2.52 2.528 2.528 0 0 1 2.521-2.521h6.313A2.528 2.528 0 0 1 24 15.165a2.528 2.528 0 0 1-2.522 2.52h-6.313z" fill="#ECB22E" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  JSON-LD Generator                                                  */
/* ------------------------------------------------------------------ */

function generateJsonLd(inputs: MetaInputs, schemaType: SchemaType): string {
  const base: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': schemaType,
  };

  switch (schemaType) {
    case 'Organization':
      return JSON.stringify(
        {
          ...base,
          name: inputs.siteName || inputs.title || 'Organization Name',
          url: inputs.url || 'https://example.com',
          logo: inputs.ogImage || '',
          description: inputs.description || '',
        },
        null,
        2,
      );
    case 'Article':
      return JSON.stringify(
        {
          ...base,
          headline: inputs.title || 'Article Headline',
          description: inputs.description || '',
          image: inputs.ogImage || '',
          author: { '@type': 'Organization', name: inputs.siteName || 'Author' },
          publisher: {
            '@type': 'Organization',
            name: inputs.siteName || 'Publisher',
            logo: { '@type': 'ImageObject', url: inputs.faviconUrl || '' },
          },
          mainEntityOfPage: { '@type': 'WebPage', '@id': inputs.url || '' },
        },
        null,
        2,
      );
    case 'Product':
      return JSON.stringify(
        {
          ...base,
          name: inputs.title || 'Product Name',
          description: inputs.description || '',
          image: inputs.ogImage || '',
          brand: { '@type': 'Brand', name: inputs.siteName || 'Brand' },
          url: inputs.url || '',
        },
        null,
        2,
      );
    default:
      return JSON.stringify(base, null, 2);
  }
}

/* ------------------------------------------------------------------ */
/*  Meta Tag Output                                                    */
/* ------------------------------------------------------------------ */

function generateMetaTags(inputs: MetaInputs, schemaType: SchemaType): string {
  const lines: string[] = [
    '<!-- Primary Meta Tags -->',
    `<title>${inputs.title}</title>`,
    `<meta name="title" content="${inputs.title}" />`,
    `<meta name="description" content="${inputs.description}" />`,
  ];

  if (inputs.themeColor) {
    lines.push(`<meta name="theme-color" content="${inputs.themeColor}" />`);
  }

  lines.push(
    '',
    '<!-- Open Graph / Facebook -->',
    '<meta property="og:type" content="website" />',
    `<meta property="og:url" content="${inputs.url}" />`,
    `<meta property="og:title" content="${inputs.title}" />`,
    `<meta property="og:description" content="${inputs.description}" />`,
    `<meta property="og:image" content="${inputs.ogImage}" />`,
  );

  if (inputs.siteName) {
    lines.push(`<meta property="og:site_name" content="${inputs.siteName}" />`);
  }

  lines.push(
    '',
    '<!-- Twitter -->',
    '<meta property="twitter:card" content="summary_large_image" />',
    `<meta property="twitter:url" content="${inputs.url}" />`,
    `<meta property="twitter:title" content="${inputs.title}" />`,
    `<meta property="twitter:description" content="${inputs.description}" />`,
    `<meta property="twitter:image" content="${inputs.ogImage}" />`,
  );

  if (inputs.twitterHandle) {
    const handle = inputs.twitterHandle.startsWith('@') ? inputs.twitterHandle : `@${inputs.twitterHandle}`;
    lines.push(`<meta property="twitter:site" content="${handle}" />`);
    lines.push(`<meta property="twitter:creator" content="${handle}" />`);
  }

  if (inputs.url) {
    lines.push('', '<!-- Canonical -->');
    lines.push(`<link rel="canonical" href="${inputs.url}" />`);
  }

  if (inputs.faviconUrl) {
    lines.push('', '<!-- Favicon -->');
    lines.push(`<link rel="icon" href="${inputs.faviconUrl}" />`);
  }

  lines.push(
    '',
    '<!-- JSON-LD Structured Data -->',
    '<script type="application/ld+json">',
    generateJsonLd(inputs, schemaType),
    '</script>',
  );

  return lines.join('\n');
}

/* ------------------------------------------------------------------ */
/*  Copy Button                                                        */
/* ------------------------------------------------------------------ */

function CopyButton({ text, label = 'Copy All Tags' }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  const copy = useCallback(() => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [text]);

  return (
    <button
      onClick={copy}
      className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-[13px] font-semibold transition ${
        copied
          ? 'bg-green-600/20 text-green-400 border border-green-500/30'
          : 'bg-violet-600 text-white shadow-lg shadow-violet-600/20 hover:bg-violet-500'
      }`}
    >
      {copied ? (
        <>
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
          </svg>
          Copied!
        </>
      ) : (
        <>
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0 0 13.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 0 1-.75.75H9.75a.75.75 0 0 1-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 0 1-2.25 2.25H6.75A2.25 2.25 0 0 1 4.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 0 1 1.927-.184" />
          </svg>
          {label}
        </>
      )}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  Code Block                                                         */
/* ------------------------------------------------------------------ */

function CodeBlock({ code }: { code: string }) {
  return (
    <div className="relative">
      <pre className="overflow-x-auto rounded-xl border border-neutral-700/50 bg-neutral-900/80 p-4 text-[12px] leading-[1.7] text-neutral-300">
        <code>{code}</code>
      </pre>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Schema Type Selector                                               */
/* ------------------------------------------------------------------ */

function SchemaSelector({ value, onChange }: { value: SchemaType; onChange: (v: SchemaType) => void }) {
  const types: SchemaType[] = ['Organization', 'Article', 'Product'];
  return (
    <div className="flex gap-2">
      {types.map((t) => (
        <button
          key={t}
          onClick={() => onChange(t)}
          className={`rounded-lg px-3 py-1.5 text-[12px] font-medium transition ${
            value === t
              ? 'bg-violet-600/20 text-violet-400 border border-violet-500/30'
              : 'bg-neutral-800/50 text-neutral-400 border border-neutral-700/40 hover:border-neutral-600 hover:text-neutral-300'
          }`}
        >
          {t}
        </button>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Component                                                     */
/* ------------------------------------------------------------------ */

export default function MetaTagGenerator() {
  const [inputs, setInputs] = useState<MetaInputs>({
    title: '',
    description: '',
    url: '',
    ogImage: '',
    siteName: '',
    twitterHandle: '',
    themeColor: '#8b5cf6',
    faviconUrl: '',
  });

  const [schemaType, setSchemaType] = useState<SchemaType>('Organization');

  const handleChange = useCallback((name: keyof MetaInputs, value: string) => {
    setInputs((prev) => ({ ...prev, [name]: value }));
  }, []);

  const metaTags = useMemo(() => generateMetaTags(inputs, schemaType), [inputs, schemaType]);

  return (
    <div className="space-y-10">
      {/* Two-column layout */}
      <div className="grid gap-8 lg:grid-cols-[420px_1fr] xl:grid-cols-[480px_1fr]">
        {/* ---- LEFT: Inputs ---- */}
        <div className="space-y-6">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-white">Page Information</h2>
            <p className="text-[13px] text-neutral-500">Fill in your page details to generate meta tags and preview how they appear across platforms.</p>
          </div>

          <div className="space-y-4 rounded-2xl border border-neutral-800/60 bg-neutral-900/30 p-5">
            <Field
              label="Page Title"
              name="title"
              value={inputs.title}
              onChange={handleChange}
              placeholder="My Awesome Page"
              charCount={{ warn: 60, max: 70 }}
            />
            <Field
              label="Description"
              name="description"
              value={inputs.description}
              onChange={handleChange}
              placeholder="A brief description of your page content..."
              textarea
              charCount={{ warn: 160, max: 200 }}
            />
            <Field
              label="Page URL"
              name="url"
              value={inputs.url}
              onChange={handleChange}
              placeholder="https://example.com/page"
            />
            <Field
              label="OG Image URL"
              name="ogImage"
              value={inputs.ogImage}
              onChange={handleChange}
              placeholder="https://example.com/og-image.png"
            />

            <div className="border-t border-neutral-800/60 pt-4">
              <p className="mb-3 text-[11px] font-medium uppercase tracking-widest text-neutral-500">Optional</p>
              <div className="space-y-4">
                <Field
                  label="Site Name"
                  name="siteName"
                  value={inputs.siteName}
                  onChange={handleChange}
                  placeholder="My Website"
                />
                <Field
                  label="Twitter Handle"
                  name="twitterHandle"
                  value={inputs.twitterHandle}
                  onChange={handleChange}
                  placeholder="@yourhandle"
                />
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-[12px] font-medium text-neutral-300">Theme Color</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={inputs.themeColor || '#8b5cf6'}
                        onChange={(e) => handleChange('themeColor', e.target.value)}
                        className="h-9 w-9 cursor-pointer rounded-md border border-neutral-700/60 bg-transparent"
                      />
                      <input
                        type="text"
                        value={inputs.themeColor}
                        onChange={(e) => handleChange('themeColor', e.target.value)}
                        className="w-full rounded-lg border border-neutral-700/60 bg-neutral-900/80 px-3 py-2 text-sm text-white placeholder-neutral-500 outline-none transition focus:border-violet-500/60 focus:ring-1 focus:ring-violet-500/30"
                        placeholder="#8b5cf6"
                      />
                    </div>
                  </div>
                  <Field
                    label="Favicon URL"
                    name="faviconUrl"
                    value={inputs.faviconUrl}
                    onChange={handleChange}
                    placeholder="https://example.com/favicon.ico"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* JSON-LD Schema Type */}
          <div className="space-y-3 rounded-2xl border border-neutral-800/60 bg-neutral-900/30 p-5">
            <div className="space-y-1">
              <h3 className="text-[13px] font-semibold text-white">JSON-LD Structured Data</h3>
              <p className="text-[11px] text-neutral-500">Choose a schema type for search engine rich results.</p>
            </div>
            <SchemaSelector value={schemaType} onChange={setSchemaType} />
          </div>
        </div>

        {/* ---- RIGHT: Previews ---- */}
        <div className="space-y-6">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-white">Live Previews</h2>
            <p className="text-[13px] text-neutral-500">See how your page will appear when shared across different platforms.</p>
          </div>

          <div className="space-y-6">
            <GooglePreview inputs={inputs} />
            <TwitterPreview inputs={inputs} />
            <FacebookPreview inputs={inputs} />
            <SlackPreview inputs={inputs} />
          </div>
        </div>
      </div>

      {/* ---- Generated Tags ---- */}
      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-white">Generated Meta Tags</h2>
            <p className="text-[13px] text-neutral-500">Copy and paste these tags into your HTML &lt;head&gt; element.</p>
          </div>
          <CopyButton text={metaTags} />
        </div>
        <CodeBlock code={metaTags} />
      </div>

      {/* ---- JSON-LD Preview ---- */}
      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-white">JSON-LD Structured Data</h2>
            <p className="text-[13px] text-neutral-500">Schema.org {schemaType} markup for rich search results.</p>
          </div>
          <CopyButton text={generateJsonLd(inputs, schemaType)} label="Copy JSON-LD" />
        </div>
        <CodeBlock code={generateJsonLd(inputs, schemaType)} />
      </div>
    </div>
  );
}
