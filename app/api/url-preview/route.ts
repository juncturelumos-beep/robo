import { NextRequest, NextResponse } from 'next/server';

interface WebsiteMetadata {
  title: string;
  description: string;
  image?: string;
  favicon?: string;
  domain: string;
}

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json();
    
    if (!url) {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 });
    }

    // Fetch the HTML content
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; URLPreviewBot/1.0)',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const html = await response.text();
    
    // Parse metadata from HTML
    const metadata: WebsiteMetadata = {
      title: '',
      description: '',
      image: '',
      favicon: '',
      domain: new URL(url).hostname,
    };

    // Extract title
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    if (titleMatch) {
      metadata.title = titleMatch[1].trim();
    }

    // Extract meta description
    const descMatch = html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["']/i);
    if (descMatch) {
      metadata.description = descMatch[1].trim();
    }

    // Extract Open Graph description
    const ogDescMatch = html.match(/<meta[^>]*property=["']og:description["'][^>]*content=["']([^"']+)["']/i);
    if (ogDescMatch && !metadata.description) {
      metadata.description = ogDescMatch[1].trim();
    }

    // Extract Open Graph title
    const ogTitleMatch = html.match(/<meta[^>]*property=["']og:title["'][^>]*content=["']([^"']+)["']/i);
    if (ogTitleMatch && !metadata.title) {
      metadata.title = ogTitleMatch[1].trim();
    }

    // Extract Open Graph image
    const ogImageMatch = html.match(/<meta[^>]*property=["']og:image["'][^>]*content=["']([^"']+)["']/i);
    if (ogImageMatch) {
      metadata.image = ogImageMatch[1].trim();
    }

    // Extract favicon
    const faviconMatch = html.match(/<link[^>]*rel=["'](?:icon|shortcut icon)["'][^>]*href=["']([^"']+)["']/i);
    if (faviconMatch) {
      const faviconUrl = faviconMatch[1].trim();
      metadata.favicon = faviconUrl.startsWith('http') ? faviconUrl : new URL(faviconUrl, url).href;
    }

    // Fallback favicon
    if (!metadata.favicon) {
      metadata.favicon = new URL('/favicon.ico', url).href;
    }

    // Clean up description if it's too long
    if (metadata.description && metadata.description.length > 200) {
      metadata.description = metadata.description.substring(0, 200) + '...';
    }

    // Fallback title
    if (!metadata.title) {
      metadata.title = metadata.domain;
    }

    // Fallback description
    if (!metadata.description) {
      metadata.description = `Visit ${metadata.domain} for more information.`;
    }

    return NextResponse.json(metadata);
  } catch (error) {
    console.error('Error fetching URL preview:', error);
    return NextResponse.json(
      { error: 'Failed to fetch URL preview' },
      { status: 500 }
    );
  }
}
