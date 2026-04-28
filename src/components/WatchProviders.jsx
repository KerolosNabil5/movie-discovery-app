import React from 'react';

function WatchProviders({ providers }) {
  if (!providers || !providers.flatrate || providers.flatrate.length === 0) {
    return null;
  }

  return (
    <div className="watch-providers">
      <span>Where to Watch:</span>
      <div className="provider-pills">
        {providers.flatrate.map(provider => (
          <a
            key={provider.provider_id}
            href={providers.link}
            target="_blank"
            rel="noopener noreferrer"
            title={provider.provider_name}
          >
            <img
              src={`https://image.tmdb.org/t/p/w45${provider.logo_path}`}
              alt={provider.provider_name}
            />
          </a>
        ))}
      </div>
    </div>
  );
}

export default WatchProviders;