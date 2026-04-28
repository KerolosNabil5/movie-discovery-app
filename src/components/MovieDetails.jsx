import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Spinner from './Spinner';
import MovieList from './MovieList';
import WatchProviders from './WatchProviders';

function MovieDetails() {
    const API_BASE_URL = 'https://api.themoviedb.org/3';
    const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
    const { id } = useParams();
    const [movie, setMovie] = useState(null);
    const [recommended, setRecommended] = useState([]);
    const [watchProviders, setWatchProviders] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    const API_OPTIONS = {
        method: 'GET',
        headers: {
            accept: 'application/json',
            Authorization: `Bearer ${API_KEY}`
        }
    };

    useEffect(() => {
        const fetchAllData = async () => {
            setIsLoading(true);
            setError('');
            setRecommended([]);
            setWatchProviders(null);

            try {
                const geoResponse = await fetch('http://ip-api.com/json/?fields=countryCode');
                const geoData = await geoResponse.json();
                const userCountry = geoData.countryCode || 'US';

                const detailsPromise = fetch(`${API_BASE_URL}/movie/${id}`, API_OPTIONS);
                const recommendationsPromise = fetch(`${API_BASE_URL}/movie/${id}/recommendations`, API_OPTIONS);
                const providersPromise = fetch(`${API_BASE_URL}/movie/${id}/watch/providers`, API_OPTIONS);

                const [detailsResponse, recommendationsResponse, providersResponse] = await Promise.all([
                    detailsPromise,
                    recommendationsPromise,
                    providersPromise
                ]);

                if (!detailsResponse.ok) {
                    throw new Error('Failed to fetch movie details.');
                }

                const detailsData = await detailsResponse.json();
                setMovie(detailsData);

                if (recommendationsResponse.ok) {
                    const recommendationsData = await recommendationsResponse.json();
                    setRecommended(recommendationsData.results || []);
                }

                if (providersResponse.ok) {
                    const providersData = await providersResponse.json();
                    if (providersData.results && providersData.results[userCountry]) {
                        setWatchProviders(providersData.results[userCountry]);
                    }
                }

            } catch (err) {
                setError(err.message);
            } finally {
                setIsLoading(false);
            }
        }
        fetchAllData();
    }, [id]);

    return (
        <main>
            <div className="pattern" />
            <div className="wrapper">
                {isLoading && (
                    <div className="flex justify-center">
                        <Spinner />
                    </div>
                )}
                {error && (
                    <p className="text-center text-red-500">{error}</p>
                )}
                {!isLoading && !error && movie && (
                    <div>
                        <Link to="/" className="text-light-200 hover:text-white transition-colors mb-8 inline-block">
                            &larr; Back to Search
                        </Link>
                        <div className="movie-details">
                            <img
                                src={movie.poster_path ? `https://image.tmdb.org/t/p/w500/${movie.poster_path}` : '/no-movie.png'}
                                alt={movie.title}
                                className="poster"
                            />
                            <div className="info">
                                <h1>{movie.title}</h1>
                                {movie.tagline && <p className="tagline">"{movie.tagline}"</p>}
                                <h2 className="overview-title">Overview</h2>
                                <p className="overview-text">{movie.overview}</p>
                                <div className="stats">
                                    <div>
                                        <span>Rating:</span>
                                        <p>{movie.vote_average?.toFixed(1)} / 10</p>
                                    </div>
                                    <div>
                                        <span>Release Date:</span>
                                        <p>{movie.release_date}</p>
                                    </div>
                                    <div>
                                        <span>Runtime:</span>
                                        <p>{movie.runtime} min</p>
                                    </div>
                                </div>
                                <div className="genres">
                                    <span>Genres:</span>
                                    <div className="pills">
                                        {movie.genres?.map(genre => (
                                            <span key={genre.id}>{genre.name}</span>
                                        ))}
                                    </div>
                                </div>
                                <WatchProviders providers={watchProviders} />
                            </div>
                        </div>
                        <MovieList title="You Might Also Like" movies={recommended} />
                    </div>
                )}
            </div>
        </main>
    );
}

export default MovieDetails;