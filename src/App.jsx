import React, { useState, useEffect, useRef } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import Search from './components/Search';
import Spinner from './components/Spinner';
import MovieCard from './components/MovieCard';
import MovieDetails from './components/MovieDetails';
import { updateSearchCount, getTrendingMovies } from './appwrite';

const API_BASE_URL = 'https://api.themoviedb.org/3';
const API_KEY = import.meta.env.VITE_TMDB_API_KEY;

const API_OPTIONS = {
    method: 'GET',
    headers: {
        accept: 'application/json',
        Authorization: `Bearer ${API_KEY}`
    }
};

const App = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [activeSearchTerm, setActiveSearchTerm] = useState('');
    const [errorMessage, setErrorMessage] = useState(null);
    const [movieList, setMovieList] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [trendingMovies, setTrendingMovies] = useState([]);

    const trendingListRef = useRef(null);

    const scrollTrending = (direction) => {
        if (trendingListRef.current) {
            const scrollAmount = trendingListRef.current.clientWidth * 0.7;
            trendingListRef.current.scrollBy({
                left: direction === 'left' ? -scrollAmount : scrollAmount,
                behavior: 'smooth',
            });
        }
    };

    const fetchMovies = async (query = '') => {
        setIsLoading(true);
        setErrorMessage('');
        try {
            const endpoint = query
                ? `${API_BASE_URL}/search/movie?query=${encodeURIComponent(query)}`
                : `${API_BASE_URL}/discover/movie?sort_by=popularity.desc`;
            const response = await fetch(endpoint, API_OPTIONS);
            if (!response.ok) {
                throw new Error('Failed to fetch movies');
            }
            const data = await response.json();
            if (data.success === false) {
                setErrorMessage(data.status_message || 'Failed to fetch movies');
                setMovieList([]);
                return;
            }
            setMovieList(data.results || []);
            if (query && data.results.length > 0) {
                await updateSearchCount(query, data.results[0]);
            }
        } catch (error) {
            console.error(`Error fetching movies: ${error}`);
            setErrorMessage('Failed to fetch movies. Please try again later.');
        } finally {
            setIsLoading(false);
        }
    };

    const fetchTrendingMovies = async () => {
        try {
            const movies = await getTrendingMovies();
            setTrendingMovies(movies);
        } catch (error) {
            console.error(`Error fetching trending movies: ${error}`);
        }
    };

    useEffect(() => {
        fetchMovies();
        fetchTrendingMovies();
    }, []);

    useEffect(() => {
        if (searchTerm === '') {
            fetchMovies();
            setActiveSearchTerm('');
        }
    }, [searchTerm]);

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        fetchMovies(searchTerm);
        setActiveSearchTerm(searchTerm);
    };

    return (
        <Routes>
            <Route path='/' element={
                <main>
                    <div className='pattern' />
                    <div className='wrapper' >
                        <header>
                            <img src="./hero.png" alt="Hero banner" />
                            <h1> Find <span className='text-gradient'> Movies </span> You'll Enjoy Without the Hassle </h1>
                            <Search
                                searchTerm={searchTerm}
                                setSearchTerm={setSearchTerm}
                                handleSearchSubmit={handleSearchSubmit}
                            />
                        </header>

                        {!searchTerm && trendingMovies.length > 0 && (
                            <section className='trending'>
                                <h2>Trending Movies</h2>
                                <div className="trending-list-container">
                                    <ul ref={trendingListRef}>
                                        {trendingMovies.map((movie, index) => (
                                            <li key={movie.$id}>
                                                <Link to={`/movie/${movie.movie_id}`}>
                                                    <p>{index + 1}</p>
                                                    <img src={movie.poster_url} alt={movie.title} />
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                    <button onClick={() => scrollTrending('left')} className="arrow left-arrow">
                                        &larr;
                                    </button>
                                    <button onClick={() => scrollTrending('right')} className="arrow right-arrow">
                                        &rarr;
                                    </button>
                                </div>
                            </section>
                        )}

                        <section className='all-movies'>
                            <h2>{activeSearchTerm ? `Results for "${activeSearchTerm}"` : 'Popular Movies'}</h2>
                            {isLoading ? (
                                <Spinner />
                            ) : errorMessage ? (
                                <p className='text-red-500'>{errorMessage}</p>
                            ) : (
                                <ul>
                                    {movieList.map((movie) => (
                                        <MovieCard key={movie.id} movie={movie} />
                                    ))}
                                </ul>
                            )}
                        </section>
                    </div>
                </main>
            } />
            <Route path='/movie/:id' element={<MovieDetails />} />
        </Routes>
    );
}

export default App;