/**
 * 3D Carousel Component
 * 
 * Based on GSAP ring carousel with Dribbble Hero Section UI design.
 * Features draggable 3D rotation with multiple visible cards.
 */

import { useState, useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import './Carousel.css';

const Carousel = () => {
  const ringRef = useRef(null);
  const containerRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const xPosRef = useRef(0);
  const rotationYRef = useRef(180);

  // Sample travel destinations data
  const destinations = [
    {
      id: 1,
      title: 'Connect, Explore, Discover',
      tagline: 'Your next adventure is just a click away.',
      image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop',
    },
    {
      id: 2,
      title: 'Mountain Escapes',
      tagline: 'Experience nature at its finest.',
      image: 'https://images.unsplash.com/photo-1526392060635-9d6019884377?w=800&h=600&fit=crop',
    },
    {
      id: 3,
      title: 'Desert Adventures',
      tagline: 'Discover the beauty of vast landscapes.',
      image: 'https://images.unsplash.com/photo-1504829857797-ddff29c27927?w=800&h=600&fit=crop',
    },
    {
      id: 4,
      title: 'Tropical Paradise',
      tagline: 'Escape to tropical wonders.',
      image: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&h=600&fit=crop',
    },
    {
      id: 5,
      title: 'Coastal Journeys',
      tagline: 'Where the ocean meets the sky.',
      image: 'https://images.unsplash.com/photo-1505142468610-359e7d316be0?w=800&h=600&fit=crop',
    },
    {
      id: 6,
      title: 'Arctic Wonders',
      tagline: 'Explore the frozen landscapes.',
      image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&h=600&fit=crop',
    },
    {
      id: 7,
      title: 'Forest Trails',
      tagline: 'Walk through nature\'s paths.',
      image: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=800&h=600&fit=crop',
    },
    {
      id: 8,
      title: 'City Lights',
      tagline: 'Discover urban adventures.',
      image: 'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=800&h=600&fit=crop',
    },
    {
      id: 9,
      title: 'Island Getaways',
      tagline: 'Relax in paradise.',
      image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&h=600&fit=crop',
    },
    {
      id: 10,
      title: 'Mountain Peaks',
      tagline: 'Reach new heights.',
      image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop',
    },
  ];

  // Initialize carousel
  useEffect(() => {
    if (!ringRef.current) return;

    const ring = ringRef.current;
    const images = ring.querySelectorAll('.carousel-img');

    // Set initial rotation
    gsap.set(ring, { rotationY: 180, cursor: 'grab' });

    // Apply 3D transforms to each image
    images.forEach((img, i) => {
      const angle = (i * -360) / destinations.length;
      gsap.set(img, {
        rotateY: angle,
        transformOrigin: '50% 50% 500px',
        z: -500,
        backfaceVisibility: 'hidden',
        opacity: 1, // Ensure images are visible
      });
      
      // Set initial background position
      img.style.backgroundPosition = getBgPos(i);
    });

    // Animate images in (from below)
    gsap.from(images, {
      duration: 1.5,
      y: 200,
      opacity: 0,
      stagger: 0.1,
      ease: 'expo.out',
    });

    // Hover effects
    const hoverHandlers = [];
    images.forEach((img) => {
      const mouseEnterHandler = () => {
        gsap.to(images, {
          opacity: (i, el) => (el === img ? 1 : 0.5),
          duration: 0.3,
          ease: 'power3',
        });
      };

      const mouseLeaveHandler = () => {
        gsap.to(images, {
          opacity: 1,
          duration: 0.3,
          ease: 'power2.inOut',
        });
      };
      
      img.addEventListener('mouseenter', mouseEnterHandler);
      img.addEventListener('mouseleave', mouseLeaveHandler);
      
      hoverHandlers.push({ mouseEnterHandler, mouseLeaveHandler });
    });
    
    // Ensure all images are fully visible after initialization
    gsap.set(images, { opacity: 1 });

    return () => {
      images.forEach((img, i) => {
        if (hoverHandlers[i]) {
          img.removeEventListener('mouseenter', hoverHandlers[i].mouseEnterHandler);
          img.removeEventListener('mouseleave', hoverHandlers[i].mouseLeaveHandler);
        }
      });
    };
  }, [destinations.length]);

  // Get background position for parallax effect
  const getBgPos = (index) => {
    if (!ringRef.current) return 'center center';
    try {
      const rotationY = gsap.getProperty(ringRef.current, 'rotationY') || 180;
      const angle = gsap.utils.wrap(0, 360, rotationY - 180 - (index * 360) / destinations.length);
      const x = 100 - (angle / 360) * 500;
      return `${x}px center`;
    } catch (e) {
      return 'center center';
    }
  };

  // Update background positions on rotation
  const updateBgPositions = () => {
    if (!ringRef.current) return;
    const images = ringRef.current.querySelectorAll('.carousel-img');
    images.forEach((img, i) => {
      img.style.backgroundPosition = getBgPos(i);
    });
  };

  // Drag start
  const dragStart = (e) => {
    setIsDragging(true);
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    xPosRef.current = Math.round(clientX);
    if (ringRef.current) {
      gsap.set(ringRef.current, { cursor: 'grabbing' });
    }
  };

  // Drag
  const drag = (e) => {
    if (!isDragging || !ringRef.current) return;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const delta = (Math.round(clientX) - xPosRef.current) % 360;

    gsap.to(ringRef.current, {
      rotationY: `-=${delta}`,
      duration: 0.1,
      ease: 'none',
      onUpdate: updateBgPositions,
    });

    xPosRef.current = Math.round(clientX);
  };

  // Drag end
  const dragEnd = () => {
    setIsDragging(false);
    if (ringRef.current) {
      gsap.set(ringRef.current, { cursor: 'grab' });
    }
  };

  // Add event listeners for dragging
  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    
    const handleMouseDown = (e) => {
      if (container.contains(e.target) || e.target.closest('.carousel-container')) {
        dragStart(e);
      }
    };
    
    const handleMouseMove = (e) => {
      if (isDragging) {
        drag(e);
      }
    };
    
    const handleMouseUp = () => {
      if (isDragging) {
        dragEnd();
      }
    };
    
    const handleTouchStart = (e) => {
      if (container.contains(e.target) || e.target.closest('.carousel-container')) {
        dragStart(e);
      }
    };
    
    const handleTouchMove = (e) => {
      if (isDragging) {
        e.preventDefault();
        drag(e);
      }
    };
    
    const handleTouchEnd = () => {
      if (isDragging) {
        dragEnd();
      }
    };

    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('touchstart', handleTouchStart, { passive: false });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', handleTouchEnd);

    return () => {
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [isDragging]);

  // Navigation functions
  const goToNext = () => {
    if (!ringRef.current) return;
    const angle = 360 / destinations.length;
    gsap.to(ringRef.current, {
      rotationY: `-=${angle}`,
      duration: 0.8,
      ease: 'power2.inOut',
      onUpdate: updateBgPositions,
    });
  };

  const goToPrevious = () => {
    if (!ringRef.current) return;
    const angle = 360 / destinations.length;
    gsap.to(ringRef.current, {
      rotationY: `+=${angle}`,
      duration: 0.8,
      ease: 'power2.inOut',
      onUpdate: updateBgPositions,
    });
  };

  return (
    <div className="carousel-stage">
      {/* Hero Text */}
      <div className="hero-text-container">
        <h1 className="hero-title">Connect, Explore, Discover</h1>
        <p className="hero-subtitle">Your next adventure is just a click away.</p>
      </div>

      {/* 3D Carousel Container */}
      <div className="carousel-container" ref={containerRef}>
        <div className="carousel-ring" ref={ringRef}>
          {destinations.map((destination, index) => (
            <div
              key={destination.id}
              className="carousel-img"
              style={{
                backgroundImage: `url(${destination.image})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
            />
          ))}
        </div>
      </div>

      {/* Explore More Button */}
      <div className="explore-more">
        <span>Explore More</span>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>

      {/* Navigation arrows */}
      <button 
        className="carousel-nav carousel-nav-left"
        onClick={goToPrevious}
        aria-label="Previous slide"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path 
            d="M15 18l-6-6 6-6" 
            stroke="currentColor" 
            strokeWidth="2.5" 
            strokeLinecap="round" 
            strokeLinejoin="round"
          />
        </svg>
      </button>
      <button 
        className="carousel-nav carousel-nav-right"
        onClick={goToNext}
        aria-label="Next slide"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path 
            d="M9 18l6-6-6-6" 
            stroke="currentColor" 
            strokeWidth="2.5" 
            strokeLinecap="round" 
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </div>
  );
};

export default Carousel;
