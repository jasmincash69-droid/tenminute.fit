// @ts-nocheck
export const prerender = false;

// Helper function to escape special XML characters
function escapeXml(str: string): string {
	return str
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&apos;');
}

export async function GET({ site, url }) {
	let scheduleUrls = [];

	try {
		const res = await fetch('https://spanelv2.andrhino.com/api/v2/appscheduleapi');
		if (res.ok) {
			const data = await res.json();

			for (const day of data) {
				if (!Array.isArray(day.schedule)) continue;

				for (const sport of day.schedule) {
					const sportName = sport.sport || '';
					if (!Array.isArray(sport.league_schedule)) continue;

					for (const ev of sport.league_schedule) {
						const sch_id = ev.sch_id || '';
						if (!sch_id) continue;

						const sch_sport = encodeURIComponent((sportName || '').toLowerCase().replace(/\s+/g, '-'));
						const sch_league = encodeURIComponent((ev.sch_league || '').toLowerCase().replace(/\s+/g, '-'));
						const teams = encodeURIComponent((ev.teams || '').toLowerCase().replace(/\s+/g, '-'));

						scheduleUrls.push(`/watch-live/${sch_sport}/${sch_league}/${teams}/${sch_id}`);
					}
				}
			}
		}
	} catch (err) {
		console.error('Error fetching schedule for sitemap:', err);
	}

	const siteUrl = site || url.origin;
	const today = new Date().toISOString();

	let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
	xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';

	// Homepage
	xml += '  <url>\n';
	xml += `    <loc>${escapeXml(siteUrl)}/</loc>\n`;
	xml += `    <lastmod>${today}</lastmod>\n`;
	xml += '    <changefreq>daily</changefreq>\n';
	xml += '    <priority>1.0</priority>\n';
	xml += '  </url>\n';

	// Schedule event pages
	for (const url of scheduleUrls) {
		xml += '  <url>\n';
		xml += `    <loc>${escapeXml(siteUrl + url)}</loc>\n`;
		xml += `    <lastmod>${today}</lastmod>\n`;
		xml += '    <changefreq>daily</changefreq>\n';
		xml += '    <priority>0.8</priority>\n';
		xml += '  </url>\n';
	}

	// Policy pages
	const policyPages = ['/privacy', '/dmca', '/contact'];
	for (const page of policyPages) {
		xml += '  <url>\n';
		xml += `    <loc>${escapeXml(siteUrl + page)}</loc>\n`;
		xml += `    <lastmod>${today}</lastmod>\n`;
		xml += '    <changefreq>monthly</changefreq>\n';
		xml += '    <priority>0.3</priority>\n';
		xml += '  </url>\n';
	}

	xml += '</urlset>';

	return new Response(xml, {
		status: 200,
		headers: {
			'Content-Type': 'application/xml',
			'Cache-Control': 'public, max-age=86400', // 24 hours cache
		}
	});
}
