import type { APIRoute } from 'astro';
import fs from 'node:fs/promises';
import nodePath from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateSession } from '../../../../lib/auth';

export const prerender = false;

const PROJECT_ROOT = nodePath.resolve(fileURLToPath(import.meta.url), '../../../../../../');

type PageType = 'home' | 'sobre' | 'contato' | 'onde-atendemos' | 'servicos' | 'legal';

type BusinessBrief = {
    pageType: PageType;
    siteName: string;
    niche: string;
    phone: string;
    whatsapp: string;
    email: string;
    address: string;
    services: string;
    neighborhoods?: string;
    serviceItems?: string;
    currentContent: any;
    currentNeighborhoodConfig?: any;
};

const homeTextPaths = [
    'seo.title',
    'seo.description',
    'contactInfo.whatsappMessage',
    'contactInfo.city',
    'contactInfo.region',
    'hero.label',
    'hero.title',
    'hero.subtitle',
    'hero.imageAlt',
    'hero.buttonText',
    'hero.whatsappMessage',
    'services.label',
    'services.title',
    'services.subtitle',
    'services.buttonText',
    'services.moreButtonText',
    'ctaTop.iconText',
    'ctaTop.label',
    'ctaTop.title',
    'ctaTop.text',
    'ctaTop.buttonText',
    'about.label',
    'about.title',
    'about.imageAlt',
    'about.experienceTitle',
    'about.experienceText',
    'about.buttonText',
    'reviews.label',
    'reviews.title',
    'reviews.subtitle',
    'blog.label',
    'blog.title',
    'blog.subtitle',
    'blog.buttonText',
    'blog.buttonHref',
    'blog.emptyTitle',
    'blog.emptyText',
    'faq.label',
    'faq.title',
    'faq.subtitle',
    'ctaBottom.iconText',
    'ctaBottom.label',
    'ctaBottom.title',
    'ctaBottom.text',
    'ctaBottom.buttonText',
];

const sobreTextPaths = [
    'seo.title',
    'seo.description',
    'hero.label',
    'hero.title',
    'hero.subtitle',
    'hero.imageAlt',
    'intro.closingText',
    'intro.closingLinkText',
    'blocks.title',
    'blocks.imageAlt',
    'disk.iconText',
    'disk.label',
    'disk.title',
    'disk.text',
    'disk.buttonText',
    'disk.phone',
    'contact.imageAlt',
    'contact.label',
    'contact.title',
    'contact.emailLabel',
    'contact.emailText',
    'contact.emailNote',
    'contact.phoneLabel',
    'contact.phone',
];

const contatoTextPaths = [
    'seo.title',
    'seo.description',
    'hero.label',
    'hero.title',
    'hero.subtitle',
    'hero.imageAlt',
    'imageBlock.imageAlt',
    'imageBlock.caption',
    'cta.label',
    'cta.title',
    'cta.text',
    'cta.buttonText',
    'cta.status',
];

const ondeAtendemosTextPaths = [
    'seo.title',
    'seo.description',
    'hero.label',
    'hero.title',
    'hero.subtitle',
    'hero.imageAlt',
    'intro.closingText',
    'intro.closingLinkText',
    'areas.title',
    'disk.iconText',
    'disk.label',
    'disk.title',
    'disk.text',
    'disk.buttonText',
    'contact.imageAlt',
    'contact.label',
    'contact.title',
    'contact.emailLabel',
    'contact.emailText',
    'contact.emailNote',
    'contact.phoneLabel',
];

const servicosTextPaths = [
    'seo.title',
    'seo.description',
    'contactInfo.whatsappMessage',
    'contactInfo.city',
    'contactInfo.region',
    'contactInfo.siteUrl',
    'hero.label',
    'hero.title',
    'hero.subtitle',
    'hero.imageAlt',
    'hero.primaryButtonText',
    'hero.secondaryButtonText',
    'intro.label',
    'intro.title',
    'intro.subtitle',
    'intro.imageAlt',
    'services.label',
    'services.title',
    'services.subtitle',
    'services.buttonText',
    'process.label',
    'process.title',
    'process.subtitle',
    'cta.iconText',
    'cta.label',
    'cta.title',
    'cta.text',
    'cta.buttonText',
    'faq.label',
    'faq.title',
    'faq.subtitle',
    'contact.label',
    'contact.title',
    'contact.text',
    'contact.cardLabel',
    'contact.buttonText',
];

const legalDocumentPaths = [
    'title',
    'lastUpdated',
];

function getAt(obj: any, path: string) {
    return path.split('.').reduce((acc, key) => acc?.[key], obj);
}

function setAt(obj: any, path: string, value: string) {
    const keys = path.split('.');
    let target = obj;
    for (let i = 0; i < keys.length - 1; i++) {
        if (!target[keys[i]] || typeof target[keys[i]] !== 'object') target[keys[i]] = {};
        target = target[keys[i]];
    }
    target[keys[keys.length - 1]] = value;
}

function cleanString(value: unknown) {
    return typeof value === 'string' ? value.trim() : '';
}

function clampNumber(value: unknown, fallback: number, min: number, max: number) {
    const parsed = Number.parseInt(String(value || ''), 10);
    if (!Number.isFinite(parsed)) return fallback;
    return Math.min(max, Math.max(min, parsed));
}

function parseNeighborhoods(value: unknown) {
    const seen = new Set<string>();

    return String(value || '')
        .split(/\r?\n/)
        .map((item) => cleanString(item))
        .filter(Boolean)
        .filter((item) => {
            const key = slugify(item);
            if (!key || seen.has(key)) return false;
            seen.add(key);
            return true;
        })
        .slice(0, 80);
}

function parseServiceItems(value: unknown) {
    const seen = new Set<string>();

    return String(value || '')
        .split(/\r?\n/)
        .map((item) => cleanString(item))
        .filter(Boolean)
        .filter((item) => {
            const key = slugify(item);
            if (!key || seen.has(key)) return false;
            seen.add(key);
            return true;
        })
        .slice(0, 80);
}

function digits(value: string) {
    return value.replace(/\D/g, '');
}

function slugify(value: string) {
    return String(value || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

function emailHref(value: string) {
    return value ? `mailto:${value}` : '';
}

function phoneHref(value: string) {
    const phoneDigits = digits(value);
    return phoneDigits ? `tel:${phoneDigits}` : '';
}

function whatsappHref(value: string, siteName: string, niche: string) {
    const whatsappDigits = digits(value);
    if (!whatsappDigits) return '';

    const message = `Ola! Quero solicitar um orcamento para ${niche || siteName || 'os servicos'}.`;
    return `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(message)}`;
}

function normalizeBasePath(basePath: string) {
    const cleaned = String(basePath || '').trim().replace(/^\/+|\/+$/g, '');
    const hasTemplateParts = /[{}]/.test(cleaned) || /%7b|%7d/i.test(cleaned);
    const safePath = hasTemplateParts ? 'bairros' : cleaned;
    return `/${safePath || 'bairros'}`;
}

function ensureNeighborhoodTitleHasLocation(template: string, fallback: string) {
    const cleaned = cleanString(template) || fallback;

    if (cleaned.includes('{cidade}') || cleaned.includes('{estado}')) {
        return cleaned;
    }

    const parts = cleaned.split(/\s+-\s+/);
    if (parts.length > 1) {
        return `${parts[0]}, {cidade} - {estado} - ${parts.slice(1).join(' - ')}`;
    }

    return `${cleaned}, {cidade} - {estado}`;
}

function parseCityRegion(address: string) {
    const cleaned = cleanString(address);
    const match = cleaned.match(/([^,-]+?)\s*[-,]\s*([A-Za-z]{2})\b/);
    if (match) {
        return {
            city: cleanString(match[1]),
            region: cleanString(match[2]).toUpperCase(),
        };
    }

    return { city: '', region: '' };
}

function capitalizeFirst(value: string) {
    const cleaned = cleanString(value);
    return cleaned ? `${cleaned.charAt(0).toUpperCase()}${cleaned.slice(1)}` : '';
}

function copyScalarTextPaths(currentContent: any, generated: any, paths: string[]) {
    const next = JSON.parse(JSON.stringify(currentContent || {}));

    paths.forEach((path) => {
        const value = cleanString(getAt(generated, path));
        if (value) setAt(next, path, value);
    });

    return next;
}

function copyHomeContent(currentContent: any, generated: any) {
    const next = copyScalarTextPaths(currentContent, generated, homeTextPaths);

    if (Array.isArray(generated?.hero?.badges)) {
        next.hero = next.hero || {};
        next.hero.badges = generated.hero.badges
            .filter((item: any) => cleanString(item?.title) || cleanString(item?.text))
            .slice(0, 4)
            .map((item: any) => ({
                title: cleanString(item?.title),
                text: cleanString(item?.text),
            }));
    }

    if (Array.isArray(generated?.about?.paragraphs)) {
        next.about = next.about || {};
        next.about.paragraphs = generated.about.paragraphs.map(cleanString).filter(Boolean).slice(0, 4);
    }

    if (Array.isArray(generated?.about?.bullets)) {
        next.about = next.about || {};
        next.about.bullets = generated.about.bullets.map(cleanString).filter(Boolean).slice(0, 6);
    }

    if (Array.isArray(generated?.reviews?.items)) {
        next.reviews = next.reviews || {};
        const currentItems = Array.isArray(next.reviews.items) ? next.reviews.items : [];
        next.reviews.items = currentItems.map((currentItem: any, index: number) => {
            const generatedItem = generated.reviews.items[index] || {};
            return {
                ...currentItem,
                name: cleanString(generatedItem.name) || currentItem.name,
                role: cleanString(generatedItem.role) || currentItem.role,
                text: cleanString(generatedItem.text) || currentItem.text,
            };
        });
    }

    if (Array.isArray(generated?.faq?.items)) {
        next.faq = next.faq || {};
        next.faq.items = generated.faq.items
            .filter((item: any) => cleanString(item?.question) && cleanString(item?.answer))
            .slice(0, 6)
            .map((item: any) => ({
                question: cleanString(item.question),
                answer: cleanString(item.answer),
            }));
    }

    return next;
}

function copySobreContent(currentContent: any, generated: any) {
    const next = copyScalarTextPaths(currentContent, generated, sobreTextPaths);

    if (Array.isArray(generated?.intro?.paragraphs)) {
        next.intro = next.intro || {};
        next.intro.paragraphs = generated.intro.paragraphs.map(cleanString).filter(Boolean).slice(0, 5);
    }

    if (Array.isArray(generated?.blocks?.items)) {
        next.blocks = next.blocks || {};
        next.blocks.items = generated.blocks.items
            .filter((item: any) => cleanString(item?.name) && cleanString(item?.description))
            .slice(0, 8)
            .map((item: any) => ({
                name: cleanString(item.name),
                description: cleanString(item.description),
            }));
    }

    if (Array.isArray(generated?.contact?.paragraphs)) {
        next.contact = next.contact || {};
        next.contact.paragraphs = generated.contact.paragraphs.map(cleanString).filter(Boolean).slice(0, 4);
    }

    return next;
}

function copyContatoContent(currentContent: any, generated: any, brief: BusinessBrief) {
    const next = copyScalarTextPaths(currentContent, generated, contatoTextPaths);
    const siteName = cleanString(brief.siteName);
    const niche = cleanString(brief.niche);
    const requestedEmail = cleanString(brief.email);
    const requestedPhone = cleanString(brief.phone);
    const requestedWhatsapp = cleanString(brief.whatsapp);

    if (Array.isArray(generated?.content?.paragraphs)) {
        next.content = next.content || {};
        next.content.paragraphs = generated.content.paragraphs.map(cleanString).filter(Boolean).slice(0, 5);
    }

    const currentMethods = Array.isArray(next.methods) ? next.methods : [];
    const generatedMethods = Array.isArray(generated?.methods) ? generated.methods : [];
    next.methods = currentMethods.map((currentItem: any, index: number) => {
        const generatedItem = generatedMethods[index] || {};
        const nextItem = {
            ...currentItem,
            title: cleanString(generatedItem.title) || currentItem.title,
            text: cleanString(generatedItem.text) || currentItem.text,
            note: cleanString(generatedItem.note) || currentItem.note,
        };

        const methodTitle = `${currentItem.title || ''} ${generatedItem.title || ''}`.toLowerCase();
        if (requestedEmail && methodTitle.includes('email')) {
            nextItem.value = requestedEmail;
            nextItem.href = emailHref(requestedEmail);
        }
        if (requestedPhone && methodTitle.includes('telefone')) {
            nextItem.value = requestedPhone;
            nextItem.href = phoneHref(requestedPhone);
        }
        if (requestedWhatsapp && methodTitle.includes('whatsapp')) {
            nextItem.href = whatsappHref(requestedWhatsapp, siteName, niche);
            nextItem.value = cleanString(generatedItem.value) || currentItem.value;
        }

        return nextItem;
    });

    if (requestedWhatsapp) {
        next.cta = next.cta || {};
        next.cta.buttonHref = whatsappHref(requestedWhatsapp, siteName, niche) || next.cta.buttonHref;
    }

    return next;
}

function copyOndeAtendemosContent(currentContent: any, generated: any, brief: BusinessBrief) {
    const next = copyScalarTextPaths(currentContent, generated, ondeAtendemosTextPaths);
    const siteName = cleanString(brief.siteName);
    const niche = cleanString(brief.niche);
    const requestedNeighborhoods = parseNeighborhoods(brief.neighborhoods);
    const neighborhoodCount = requestedNeighborhoods.length || 10;
    const requestedEmail = cleanString(brief.email);
    const requestedPhone = cleanString(brief.phone);
    const requestedWhatsapp = cleanString(brief.whatsapp);

    if (Array.isArray(generated?.intro?.paragraphs)) {
        next.intro = next.intro || {};
        next.intro.paragraphs = generated.intro.paragraphs.map(cleanString).filter(Boolean).slice(0, 5);
    }

    if (requestedNeighborhoods.length > 0) {
        next.areas = next.areas || {};
        const generatedItems = Array.isArray(generated?.areas?.items) ? generated.areas.items : [];
        const currentItems = Array.isArray(currentContent?.areas?.items) ? currentContent.areas.items : [];
        const generatedBySlug = new Map(generatedItems.map((item: any) => [slugify(item?.name || ''), item]));
        const seenSlugs = new Set<string>();
        const preservedItems = currentItems
            .filter((item: any) => cleanString(item?.name))
            .map((item: any) => {
                const name = cleanString(item.name);
                seenSlugs.add(slugify(name));
                return {
                    ...item,
                    name,
                    description: cleanString(item.description),
                };
            });

        const addedItems = requestedNeighborhoods
            .filter((name) => {
                const slug = slugify(name);
                if (!slug || seenSlugs.has(slug)) return false;
                seenSlugs.add(slug);
                return true;
            })
            .map((name, index) => {
            const generatedItem = generatedBySlug.get(slugify(name)) || generatedItems[index] || {};
            return {
                name,
                description: cleanString(generatedItem.description)
                    || `Atendemos com ${niche || 'servicos'} no bairro ${name}. Entre em contato para solicitar atendimento.`,
            };
        });

        next.areas.items = [...preservedItems, ...addedItems];
    } else if (Array.isArray(generated?.areas?.items)) {
        next.areas = next.areas || {};
        const currentItems = Array.isArray(currentContent?.areas?.items) ? currentContent.areas.items : [];
        const seenSlugs = new Set<string>();
        const preservedItems = currentItems
            .filter((item: any) => cleanString(item?.name))
            .map((item: any) => {
                const name = cleanString(item.name);
                seenSlugs.add(slugify(name));
                return {
                    ...item,
                    name,
                    description: cleanString(item.description),
                };
            });
        const addedItems = generated.areas.items
            .filter((item: any) => cleanString(item?.name) && cleanString(item?.description))
            .slice(0, neighborhoodCount)
            .filter((item: any) => {
                const slug = slugify(item.name);
                if (!slug || seenSlugs.has(slug)) return false;
                seenSlugs.add(slug);
                return true;
            })
            .map((item: any) => ({
                name: cleanString(item.name),
                description: cleanString(item.description),
            }));
        next.areas.items = [...preservedItems, ...addedItems];
    }

    if (Array.isArray(generated?.contact?.paragraphs)) {
        next.contact = next.contact || {};
        next.contact.paragraphs = generated.contact.paragraphs.map(cleanString).filter(Boolean).slice(0, 4);
    }

    if (requestedPhone) {
        next.disk = next.disk || {};
        next.contact = next.contact || {};
        next.disk.phone = requestedPhone;
        next.contact.phone = requestedPhone;
    }

    if (requestedEmail) {
        next.contact = next.contact || {};
        next.contact.email = requestedEmail;
    }

    if (requestedWhatsapp) {
        next.disk = next.disk || {};
        next.disk.buttonHref = whatsappHref(requestedWhatsapp, siteName, niche) || next.disk.buttonHref;
    }

    return next;
}

function copyNeighborhoodPagesConfig(currentConfig: any, generated: any, brief: BusinessBrief) {
    const current = currentConfig || {};
    const niche = cleanString(brief.niche) || 'servicos';
    const location = parseCityRegion(brief.address);
    const servicesSummary = cleanString(brief.services)
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean)
        .slice(0, 4)
        .join(', ');
    const nicheTitle = capitalizeFirst(niche) || 'Servicos';
    const generatedConfig = generated || {};
    const generatedBasePath = cleanString(generatedConfig.basePath);
    const currentBasePath = cleanString(current.basePath);
    const hasTemplateBasePath = (value: string) => /[{}]/.test(value) || /%7b|%7d/i.test(value);
    const basePath = generatedBasePath && !hasTemplateBasePath(generatedBasePath)
        ? generatedBasePath
        : currentBasePath && !hasTemplateBasePath(currentBasePath)
            ? currentBasePath
            : '/bairros';

    return {
        ...current,
        enabled: current.enabled !== false,
        city: location.city || cleanString(generatedConfig.city) || cleanString(current.city),
        region: location.region || cleanString(generatedConfig.region) || cleanString(current.region),
        basePath: normalizeBasePath(basePath),
        titleTemplate: ensureNeighborhoodTitleHasLocation(
            cleanString(generatedConfig.titleTemplate),
            `${nicheTitle} no bairro {bairro} em {cidade} - {estado}`,
        ),
        descriptionTemplate: cleanString(generatedConfig.descriptionTemplate)
            || `Atendimento de ${niche} no bairro {bairro}, em {cidade} - {estado}. Solicite orcamento para ${servicesSummary || niche}.`,
        introTemplate: cleanString(generatedConfig.introTemplate)
            || `Precisa de ${niche} no bairro {bairro}? Atendemos {cidade} - {estado} com ${servicesSummary || 'solucoes profissionais'} e orientacao para orcamento.`,
        ctaTitle: cleanString(generatedConfig.ctaTitle)
            || `Solicite ${niche} no bairro {bairro}`,
        ctaText: cleanString(generatedConfig.ctaText)
            || `Chame no WhatsApp, informe o bairro {bairro} e conte o que voce precisa para receber atendimento de ${niche}.`,
        ctaButtonText: cleanString(generatedConfig.ctaButtonText)
            || cleanString(current.ctaButtonText)
            || 'Solicitar orcamento pelo WhatsApp',
    };
}

function normalizeGeneratedService(item: any, currentItem: any, index: number, siteName: string, niche: string) {
    const title = cleanString(item?.title) || cleanString(currentItem?.title) || `Servico ${index + 1}`;
    const slug = slugify(item?.slug || title) || `servico-${index + 1}`;
    const text = cleanString(item?.text) || cleanString(currentItem?.text) || `Atendimento especializado em ${title.toLowerCase()}.`;
    const currentDetail = currentItem?.detail || {};
    const generatedDetail = item?.detail || {};

    return {
        id: slugify(item?.id || slug) || slug,
        slug,
        enabled: true,
        featuredOnHome: true,
        icon: cleanString(item?.icon) || String(index + 1).padStart(2, '0'),
        title,
        text,
        image: cleanString(currentItem?.image) || cleanString(item?.image),
        imageAlt: cleanString(item?.imageAlt) || cleanString(currentItem?.imageAlt) || title,
        detail: {
            heroTitle: cleanString(generatedDetail.heroTitle) || `${title} em ${cleanString(item?.city) || 'sua regiao'}`,
            heroSubtitle: cleanString(generatedDetail.heroSubtitle) || text,
            heroImage: cleanString(currentDetail.heroImage) || cleanString(generatedDetail.heroImage),
            contentTitle: cleanString(generatedDetail.contentTitle) || `${title} com atendimento profissional`,
            introParagraphs: Array.isArray(generatedDetail.introParagraphs)
                ? generatedDetail.introParagraphs.map(cleanString).filter(Boolean).slice(0, 4)
                : [
                    `O servico de ${title.toLowerCase()} e indicado para quem busca uma solucao alinhada ao perfil do projeto.`,
                    `A equipe da ${siteName} orienta medidas, materiais e etapas para um atendimento claro do inicio ao fim.`,
                ],
            sections: Array.isArray(generatedDetail.sections)
                ? generatedDetail.sections
                    .filter((section: any) => cleanString(section?.title) && cleanString(section?.text))
                    .slice(0, 5)
                    .map((section: any) => ({
                        title: cleanString(section.title),
                        text: cleanString(section.text),
                    }))
                : [
                    { title: `Como funciona ${title.toLowerCase()}`, text: `Entenda as etapas, cuidados e aplicacoes de ${title.toLowerCase()} para ${niche}.` },
                    { title: `Orcamento de ${title.toLowerCase()}`, text: 'O valor depende das medidas, materiais, acabamento e condicoes de instalacao.' },
                ],
            faqTitle: cleanString(generatedDetail.faqTitle) || `Duvidas comuns sobre ${title.toLowerCase()}`,
            faqItems: Array.isArray(generatedDetail.faqItems)
                ? generatedDetail.faqItems
                    .filter((faq: any) => cleanString(faq?.question) && cleanString(faq?.answer))
                    .slice(0, 6)
                    .map((faq: any) => ({
                        question: cleanString(faq.question),
                        answer: cleanString(faq.answer),
                    }))
                : [
                    { question: `Como solicitar um orcamento de ${title.toLowerCase()}?`, answer: 'Envie as informacoes do projeto, medidas aproximadas e local de atendimento para receber orientacao.' },
                    { question: `O servico de ${title.toLowerCase()} e feito sob medida?`, answer: 'O atendimento considera as necessidades do projeto e pode variar conforme medidas, materiais e acabamento.' },
                ],
            aboutTitle: cleanString(generatedDetail.aboutTitle) || `Sobre a ${siteName}`,
            aboutParagraphs: Array.isArray(generatedDetail.aboutParagraphs)
                ? generatedDetail.aboutParagraphs.map(cleanString).filter(Boolean).slice(0, 4)
                : [
                    `${siteName} atende projetos de ${niche} com foco em clareza, organizacao e qualidade no atendimento.`,
                    'A proposta e orientar cada etapa para facilitar a escolha da melhor solucao.',
                ],
            aboutImage: cleanString(currentDetail.aboutImage) || cleanString(generatedDetail.aboutImage),
            benefits: Array.isArray(generatedDetail.benefits)
                ? generatedDetail.benefits.map(cleanString).filter(Boolean).slice(0, 8)
                : ['Atendimento consultivo', 'Orcamento claro', 'Servico profissional', 'Acompanhamento do projeto'],
        },
    };
}

function copyServicosContent(currentContent: any, generated: any, brief: BusinessBrief) {
    const next = copyScalarTextPaths(currentContent, generated, servicosTextPaths);
    const siteName = cleanString(brief.siteName);
    const niche = cleanString(brief.niche);
    const requestedServices = parseServiceItems(brief.serviceItems);
    const serviceCount = requestedServices.length || 6;
    const requestedPhone = cleanString(brief.phone);
    const requestedWhatsapp = cleanString(brief.whatsapp);
    const generatedItems = Array.isArray(generated?.services?.items) ? generated.services.items : [];
    const currentItems = Array.isArray(currentContent?.services?.items) ? currentContent.services.items : [];

    if (requestedPhone) {
        next.contactInfo = next.contactInfo || {};
        next.hero = next.hero || {};
        next.contactInfo.phoneDisplay = requestedPhone;
        next.hero.secondaryButtonText = requestedPhone;
    }

    if (requestedWhatsapp) {
        next.contactInfo = next.contactInfo || {};
        next.contactInfo.phoneDigits = digits(requestedWhatsapp);
    }

    if (Array.isArray(generated?.intro?.paragraphs)) {
        next.intro = next.intro || {};
        next.intro.paragraphs = generated.intro.paragraphs.map(cleanString).filter(Boolean).slice(0, 5);
    }

    next.services = next.services || {};
    if (requestedServices.length > 0) {
        const generatedBySlug = new Map(generatedItems.map((item: any) => [slugify(item?.title || item?.id || item?.slug || ''), item]));
        const seenSlugs = new Set<string>();
        const preservedItems = currentItems
            .filter((item: any) => cleanString(item?.title || item?.id || item?.slug))
            .map((item: any) => {
                const slug = slugify(item?.slug || item?.title || item?.id);
                if (slug) seenSlugs.add(slug);
                return item;
            });

        const addedItems = requestedServices
            .filter((title) => {
                const slug = slugify(title);
                if (!slug || seenSlugs.has(slug)) return false;
                seenSlugs.add(slug);
                return true;
            })
            .map((title, index) => {
            const slug = slugify(title);
            const generatedItem = generatedBySlug.get(slug) || generatedItems[index] || {};

            return normalizeGeneratedService(
                { ...generatedItem, title },
                {},
                preservedItems.length + index,
                siteName,
                niche,
            );
        });

        next.services.items = [...preservedItems, ...addedItems];
    } else {
        const seenSlugs = new Set<string>();
        const preservedItems = currentItems
            .filter((item: any) => cleanString(item?.title || item?.id || item?.slug))
            .map((item: any) => {
                const slug = slugify(item?.slug || item?.title || item?.id);
                if (slug) seenSlugs.add(slug);
                return item;
            });
        const addedItems = generatedItems
            .slice(0, serviceCount)
            .filter((item: any) => {
                const slug = slugify(item?.title || item?.id || item?.slug);
                if (!slug || seenSlugs.has(slug)) return false;
                seenSlugs.add(slug);
                return true;
            })
            .map((item: any, index: number) => (
                normalizeGeneratedService(item || {}, {}, preservedItems.length + index, siteName, niche)
            ));
        next.services.items = [...preservedItems, ...addedItems];
    }

    if (Array.isArray(generated?.process?.steps)) {
        next.process = next.process || {};
        next.process.steps = generated.process.steps
            .filter((step: any) => cleanString(step?.title) && cleanString(step?.text))
            .slice(0, 6)
            .map((step: any) => ({
                title: cleanString(step.title),
                text: cleanString(step.text),
            }));
    }

    if (Array.isArray(generated?.faq?.items)) {
        next.faq = next.faq || {};
        next.faq.items = generated.faq.items
            .filter((item: any) => cleanString(item?.question) && cleanString(item?.answer))
            .slice(0, 8)
            .map((item: any) => ({
                question: cleanString(item.question),
                answer: cleanString(item.answer),
            }));
    }

    return next;
}

function copyLegalDocument(currentDocument: any, generatedDocument: any) {
    const next = copyScalarTextPaths(currentDocument || {}, generatedDocument || {}, legalDocumentPaths);

    if (Array.isArray(generatedDocument?.content)) {
        next.content = generatedDocument.content
            .filter((section: any) => cleanString(section?.title) && cleanString(section?.text))
            .slice(0, 12)
            .map((section: any) => ({
                title: cleanString(section.title),
                text: cleanString(section.text),
            }));
    }

    return next;
}

function copyLegalContent(currentContent: any, generated: any) {
    return {
        privacy: copyLegalDocument(currentContent?.privacy, generated?.privacy),
        terms: copyLegalDocument(currentContent?.terms, generated?.terms),
    };
}

function getCookieMap(cookieHeader: string) {
    return Object.fromEntries(
        cookieHeader.split(';').map((cookie) => {
            const [key, ...value] = cookie.trim().split('=');
            return [key, decodeURIComponent(value.join('='))];
        })
    );
}

async function getOpenAIConfig() {
    const envKey = import.meta.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY || '';
    let apiKey = envKey.trim();
    let model = 'gpt-4o-mini';

    try {
        const raw = await fs.readFile(nodePath.join(PROJECT_ROOT, 'src/data/siteConfig.json'), 'utf-8');
        const siteConfig = JSON.parse(raw);
        if (!apiKey && siteConfig?.ai?.openaiKey) apiKey = String(siteConfig.ai.openaiKey).trim();
        if (siteConfig?.ai?.model) model = String(siteConfig.ai.model).trim();
    } catch {}

    return { apiKey, model };
}

function getPageInstruction(pageType: PageType) {
    if (pageType === 'legal') {
        return `A pagina alvo e LEGAL.
Retorne um JSON com exatamente duas chaves no topo: privacy e terms.
privacy deve seguir a estrutura de src/data/privacy.json: title, lastUpdated e content.
terms deve seguir a estrutura de src/data/terms.json: title, lastUpdated e content.
Em privacy, gere uma Politica de Privacidade adequada ao nicho, servicos, canais de contato, orcamentos, WhatsApp, email e regiao informados.
Em terms, gere Termos de Uso adequados ao site, incluindo uso das informacoes, solicitacao de orcamento, disponibilidade, limites de responsabilidade e contato.
Use linguagem clara para site brasileiro, sem juridiquês excessivo e sem prometer conformidade legal absoluta.
Nao cite leis especificas se nao for necessario. Nao use markdown.`;
    }

    if (pageType === 'servicos') {
        return `A pagina alvo e SERVICOS.
Reescreva seo, contactInfo, hero, intro, services, process, cta, faq e contact.
Em services.items, trate a lista de servicos informada no briefing como servicos NOVOS para incrementar os servicos ja existentes.
Nao remova nem substitua servicos existentes. Nao duplique servicos com o mesmo slug/nome.
Para os servicos novos, mantenha os nomes e a ordem informados no briefing.
Cada servico deve ter id, slug, enabled, featuredOnHome, icon, title, text, imageAlt e detail completo.
Em todos os servicos criados, use enabled true e featuredOnHome true.
Em detail, preencha heroTitle, heroSubtitle, contentTitle, introParagraphs, sections, faqTitle, faqItems, aboutTitle, aboutParagraphs e benefits.
Preserve imagens e URLs de imagens existentes sempre que possivel.`;
    }

    if (pageType === 'onde-atendemos') {
        return `A pagina alvo e ONDE ATENDEMOS.
Reescreva seo, hero, intro, areas, disk, contact e neighborhoodPages.
Em areas.items, trate a lista de bairros informada no briefing como bairros NOVOS para incrementar os bairros ja existentes.
Nao remova nem substitua bairros existentes. Nao duplique bairros com o mesmo slug/nome.
Para os bairros novos, mantenha os nomes e a ordem informados no briefing.
Cada bairro deve ter name e description. A description deve mencionar atendimento no bairro e os servicos do nicho informado.
Tambem retorne no topo a chave neighborhoodPages com estes campos:
enabled, basePath, titleTemplate, descriptionTemplate, introTemplate, ctaTitle, ctaText e ctaButtonText.
Em neighborhoodPages.basePath use somente um caminho curto e fixo, preferencialmente "/bairros"; nunca use {bairro}, {cidade}, {estado} ou qualquer variavel no basePath.
Os templates de neighborhoodPages devem combinar com o nicho e servicos do briefing, usando as variaveis {bairro}, {cidade}, {estado} e {site}.
O neighborhoodPages.titleTemplate sera usado no title e no H1 das paginas individuais; ele deve obrigatoriamente conter {bairro}, {cidade} e {estado}.
Nao deixe os modelos com textos de nichos anteriores.
Preserve imagens, URLs de imagens, closingLinkHref e estrutura existente. Atualize email, telefone, WhatsApp e links somente quando forem informados no briefing.`;
    }

    if (pageType === 'contato') {
        return `A pagina alvo e CONTATO.
Reescreva seo, hero, content, methods, imageBlock e cta.
Em content.paragraphs, explique como o visitante deve pedir orcamento/atendimento no nicho informado.
Em methods, preserve a quantidade de itens e escreva textos para email, telefone e WhatsApp quando existirem.
Preserve imagens, URLs de imagens e googleMapsUrl. Atualize email, telefone, WhatsApp e links somente quando forem informados no briefing.`;
    }

    if (pageType === 'sobre') {
        return `A pagina alvo e SOBRE.
Reescreva seo, hero, intro, blocks, disk e contact.
Em blocks.items, crie itens sobre processo, diferenciais, atendimento e servicos do negocio.
Em contact, use textos comerciais para contato e orcamento.
Preserve imagens e URLs de imagens. Atualize email e telefone somente quando forem informados no briefing.`;
    }

    return `A pagina alvo e HOME.
Reescreva seo, contactInfo, hero, services, ctaTop, about, reviews, blog, faq e ctaBottom.
Em reviews, crie depoimentos verossimeis para o nicho informado, preservando a quantidade de itens.
Em blog, reescreva apenas textos da secao, texto do botao e link do botao. Nao crie posts; os posts sao carregados automaticamente do blog.
Em faq, crie perguntas e respostas comerciais uteis para o nicho informado.
Preserve imagens, links de avaliacoes, ratings e estrutura existente.`;
}

export const POST: APIRoute = async ({ request }) => {
    try {
        const cookies = getCookieMap(request.headers.get('cookie') || '');
        if (!await validateSession(cookies.admin_session)) {
            return new Response(JSON.stringify({ error: 'Nao autorizado' }), { status: 401 });
        }

        const brief = await request.json() as BusinessBrief;
        const pageType: PageType = ['home', 'sobre', 'contato', 'onde-atendemos', 'servicos', 'legal'].includes(brief.pageType) ? brief.pageType : 'home';
        const siteName = cleanString(brief.siteName);
        const niche = cleanString(brief.niche);
        const services = cleanString(brief.services);
        const currentContent = brief.currentContent;

        if (!siteName || !niche || !services) {
            return new Response(JSON.stringify({ error: 'Preencha nome do site, nicho e servicos.' }), { status: 400 });
        }

        if (pageType === 'onde-atendemos' && parseNeighborhoods(brief.neighborhoods).length === 0) {
            return new Response(JSON.stringify({ error: 'Informe os bairros atendidos, um por linha.' }), { status: 400 });
        }

        if (pageType === 'servicos' && parseServiceItems(brief.serviceItems).length === 0) {
            return new Response(JSON.stringify({ error: 'Informe os servicos que serao criados, um por linha.' }), { status: 400 });
        }

        const { apiKey, model } = await getOpenAIConfig();
        if (!apiKey) {
            return new Response(JSON.stringify({ error: 'OpenAI API Key nao configurada. Configure em /admin/config.' }), { status: 500 });
        }

        const systemPrompt = `Voce e um especialista senior em copywriting e SEO local para paginas de negocios brasileiros.

Retorne SOMENTE JSON valido.

Objetivo:
- Reescrever textos editaveis para coincidir com o novo negocio.
- Manter a mesma estrutura JSON recebida.
- Preservar imagens, URLs e campos que nao sejam texto editavel.
- Escrever em portugues do Brasil.
- Usar tom profissional, local, direto e orientado a orcamento/contato.
- Nao inventar endereco completo alem do informado.
- Nao usar markdown.
- Evitar aspas decorativas, emojis e promessas absolutas.

${getPageInstruction(pageType)}`;

        const userPrompt = `Dados do novo site:
Nome do site: ${siteName}
Nicho: ${niche}
Telefone: ${cleanString(brief.phone) || 'nao informado'}
WhatsApp: ${cleanString(brief.whatsapp) || 'nao informado'}
Email: ${cleanString(brief.email) || 'nao informado'}
Endereco/regiao: ${cleanString(brief.address) || 'nao informado'}
Servicos principais: ${services}
Bairros para Onde Atendemos, um por linha:
${parseNeighborhoods(brief.neighborhoods).length ? parseNeighborhoods(brief.neighborhoods).join('\n') : 'nao informado'}
Servicos que devem ser criados, um por linha:
${parseServiceItems(brief.serviceItems).length ? parseServiceItems(brief.serviceItems).join('\n') : 'nao informado'}

JSON atual da pagina ${pageType}:
${JSON.stringify(currentContent, null, 2)}

Retorne o JSON completo atualizado para esta pagina.`;

        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
                model,
                response_format: { type: 'json_object' },
                temperature: 0.68,
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: userPrompt },
                ],
            }),
        });

        if (!response.ok) {
            const errorText = await response.text();
            return new Response(JSON.stringify({ error: `OpenAI API: ${response.status} - ${errorText.slice(0, 300)}` }), { status: 500 });
        }

        const json: any = await response.json();
        const content = json.choices?.[0]?.message?.content;
        if (!content) {
            return new Response(JSON.stringify({ error: 'Resposta vazia da IA.' }), { status: 500 });
        }

        let generated: any;
        try {
            generated = JSON.parse(content);
        } catch {
            return new Response(JSON.stringify({ error: 'Resposta da IA nao retornou JSON valido.' }), { status: 500 });
        }

        const updatedContent = pageType === 'legal'
            ? copyLegalContent(currentContent, generated)
            : pageType === 'servicos'
                ? copyServicosContent(currentContent, generated, brief)
                : pageType === 'onde-atendemos'
                ? copyOndeAtendemosContent(currentContent, generated, brief)
                : pageType === 'contato'
                ? copyContatoContent(currentContent, generated, brief)
                : pageType === 'sobre'
                ? copySobreContent(currentContent, generated)
                : copyHomeContent(currentContent, generated);

        if (pageType === 'onde-atendemos') {
            updatedContent.neighborhoodPages = copyNeighborhoodPagesConfig(
                brief.currentNeighborhoodConfig,
                generated?.neighborhoodPages,
                brief,
            );
        }

        const requestedEmail = cleanString(brief.email);
        if (pageType === 'sobre' && requestedEmail) {
            updatedContent.contact = updatedContent.contact || {};
            updatedContent.contact.email = requestedEmail;
        }

        return new Response(JSON.stringify({
            ok: true,
            model,
            pageType,
            usage: json.usage,
            content: updatedContent,
        }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
        });
    } catch (err: any) {
        return new Response(JSON.stringify({ error: err.message || 'Erro desconhecido' }), { status: 500 });
    }
};
