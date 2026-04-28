import React, { useRef, useState, useEffect } from 'react';
import MovieCard from './MovieCard';

function MovieList({ title, movies }) {
  const listRef = useRef(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);

  if (!movies || movies.length === 0) {
    return null;
  }

  const handleScroll = () => {
    if (listRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = listRef.current;
      setShowLeftArrow(scrollLeft > 1);
      setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 1);
    }
  };

  const scroll = (direction) => {
    if (listRef.current) {
      const scrollAmount = listRef.current.clientWidth * 0.8;
      listRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  useEffect(() => {
    const listElement = listRef.current;
    if (listElement) {
      handleScroll();
      listElement.addEventListener('scroll', handleScroll);
      return () => listElement.removeEventListener('scroll', handleScroll);
    }
  }, [movies]);

  return (
    <section className="movie-list-section">
      <div className="movie-list-header">
        <h2>{title}</h2>
        <div className="navigation-arrows">
          {showLeftArrow && (
            <button onClick={() => scroll('left')} className="arrow left-arrow">
              &larr;
            </button>
          )}
          {showRightArrow && (
            <button onClick={() => scroll('right')} className="arrow right-arrow">
              &rarr;
            </button>
          )}
        </div>
      </div>
      <ul ref={listRef} className="movie-list-scroll">
        {movies.map((movie) => (
          <li key={movie.id}>
            <MovieCard movie={movie} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export default MovieList;