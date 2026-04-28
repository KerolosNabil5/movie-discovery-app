import JustWatch from 'justwatch-api';

export default async function handler(req, res) {
  const { title, country } = req.query;

  if (!title || !country) {
    return res.status(400).json({ error: 'Movie title and country are required.' });
  }

  try {
    const jw = new JustWatch({ country });
    const searchResult = await jw.search({ query: title, content_types: ['movie'] });

    if (!searchResult.items || searchResult.items.length === 0) {
      return res.status(200).json([]);
    }

    const movieDetails = await jw.getOffers(searchResult.items[0].id, 'movie');

    if (!movieDetails.offers) {
      return res.status(200).json([]);
    }

    const offers = movieDetails.offers
      .filter(offer => offer.monetization_type === 'flatrate' && offer.urls?.standard_web)
      .map(offer => ({
        provider_id: offer.provider_id,
        name: offer.package_short_name,
        logo_url: `https://images.justwatch.com${offer.icon_url.replace('{profile}', 's100')}`,
        url: offer.urls.standard_web,
      }));

    const uniqueOffers = Array.from(new Map(offers.map(item => [item['provider_id'], item])).values());

    res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate');
    return res.status(200).json(uniqueOffers);

  } catch (error) {
    console.error('JustWatch API error:', error);
    return res.status(500).json({ error: 'Failed to fetch watch providers.' });
  }
}