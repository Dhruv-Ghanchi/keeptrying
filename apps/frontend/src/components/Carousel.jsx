/**
 * Basic Horizontal Sliding Carousel
 * Simple carousel with 5 horizontal images, each covering 60% width
 */

import { useState, useEffect, useRef } from 'react';
import './Carousel.css';

const Carousel = () => {
  // Multiple scenic images for continuous seamless loop
  const images = [
    {
      id: 1,
      url: 'https://images.unsplash.com/photo-1505142468610-359e7d316be0?w=1200&h=400&fit=crop',
      title: 'Coastal Sunrise'
    },
    {
      id: 2,
      url: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1200&h=400&fit=crop',
      title: 'Sky & Clouds'
    },
    {
      id: 3,
      url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&h=400&fit=crop',
      title: 'Mountain Lake'
    },
    {
      id: 4,
      url: 'https://images.unsplash.com/photo-1504829857797-ddff29c27927?w=1200&h=400&fit=crop',
      title: 'Desert Archway'
    },
    {
      id: 5,
      url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&h=400&fit=crop',
      title: 'Ocean Waves'
    },
    {
      id: 6,
      url: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1200&h=400&fit=crop',
      title: 'Mountain Road'
    },
    {
      id: 7,
      url: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1200&h=400&fit=crop',
      title: 'Mountain Peaks'
    },
    {
      id: 8,
      url: 'https://images.unsplash.com/photo-1501594907352-04cda38ebc29?w=1200&h=400&fit=crop',
      title: 'Tropical Beach'
    },
    {
      id: 9,
      url: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=1200&h=400&fit=crop',
      title: 'Ocean Sunset'
    },
    {
      id: 10,
      url: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1200&h=400&fit=crop',
      title: 'Forest Path'
    },
    {
      id: 11,
      url: 'https://images.unsplash.com/photo-1506744038136-46273834b3cd?w=1200&h=400&fit=crop',
      title: 'Mountain Reflection'
    },
    {
      id: 12,
      url: 'https://images.unsplash.com/photo-1511497584788-876760111969?w=1200&h=400&fit=crop',
      title: 'City Skyline'
    }
  ];

  const totalImages = images.length;


  // Navigation functions - pause rotation temporarily
  const goToNext = () => {
    // Navigation can pause auto-rotation if needed
  };

  const goToPrevious = () => {
    // Navigation can pause auto-rotation if needed
  };

  // Scroll down to show content below
  const handleExploreMore = () => {
    const carouselSection = document.querySelector('.carousel-hero-section');
    if (carouselSection) {
      const sectionHeight = carouselSection.offsetHeight;
      window.scrollTo({
        top: sectionHeight,
        behavior: 'smooth'
      });
    } else {
      // Fallback: scroll by viewport height
      window.scrollTo({
        top: window.innerHeight,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className="carousel-hero-section">
      {/* Hero Text Section */}
      <div className="carousel-hero-text">
        <h1 className="carousel-heading">Connect, Explore, Discover</h1>
        <p className="carousel-subtitle">Your next adventure is just a click away.</p>
      </div>

      {/* 3D Rotating Ring Carousel */}
      <div className="carousel-container">
        <div className="carousel-ring">
          {/* Duplicate images multiple times for seamless infinite loop */}
          {[...images, ...images, ...images, ...images].map((image, index) => {
            // Calculate rotation for each card - with gap spacing
            // Using 52deg spacing to add a little gap between cards
            // Position cards so they enter from left (90deg) and exit to right (-90deg)
            // First card at 90deg (left), rotates to front (0deg), then to right (-90deg)
            const rotateY = 90 + (index * -52);
            return (
              <div 
                key={`${image.id}-${index}`}
                className="carousel-slide"
                style={{
                  '--rotate-y': `${rotateY}deg`,
                  '--index': index
                }}
              >
                <img 
                  src={image.url}
                  alt={image.title}
                  className="carousel-image"
                />
              </div>
            );
          })}
        </div>

        {/* Navigation Arrows */}
        <button 
          className="carousel-nav-btn carousel-nav-left"
          onClick={goToPrevious}
          aria-label="Previous image"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        <button 
          className="carousel-nav-btn carousel-nav-right"
          onClick={goToNext}
          aria-label="Next image"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>

      {/* Explore More CTA */}
      <div className="carousel-explore-cta" onClick={handleExploreMore}>
        <span className="explore-text">Explore More</span>
        <button className="explore-button" onClick={handleExploreMore} aria-label="Explore more">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>
    </div>
  );
};

export default Carousel;
