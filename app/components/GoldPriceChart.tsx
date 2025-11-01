'use client';

import { useEffect, useRef, useState } from 'react';

interface NearestPoint {
  price: number;
  month: string;
  index: number;
  x: number;
  y: number;
}

export default function GoldPriceChart() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [tooltip, setTooltip] = useState<{ show: boolean; x: number; y: number; price: number; month: string }>({
    show: false,
    x: 0,
    y: 0,
    price: 0,
    month: ''
  });

  // Gold price data for last 12 months
  const goldPriceData = [
    { month: 'Nov 2024', price: 125.50 },
    { month: 'Dec 2024', price: 127.20 },
    { month: 'Jan 2025', price: 124.80 },
    { month: 'Feb 2025', price: 126.30 },
    { month: 'Mar 2025', price: 128.90 },
    { month: 'Apr 2025', price: 130.10 },
    { month: 'May 2025', price: 127.70 },
    { month: 'Jun 2025', price: 129.40 },
    { month: 'Jul 2025', price: 131.20 },
    { month: 'Aug 2025', price: 128.60 },
    { month: 'Sep 2025', price: 130.80 },
    { month: 'Oct 2025', price: 129.06 }
  ];

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const drawChart = () => {
      // Set canvas size to match container
      const containerRect = container.getBoundingClientRect();
      canvas.width = containerRect.width;
      canvas.height = containerRect.height - 25; // Leave space for label

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Chart configuration - responsive padding
    const isMobile = window.innerWidth <= 768;
    const isTablet = window.innerWidth <= 1024;
    
    const padding = isMobile 
      ? { top: 10, right: 10, bottom: 20, left: 35 }
      : isTablet 
      ? { top: 12, right: 12, bottom: 22, left: 40 }
      : { top: 15, right: 15, bottom: 25, left: 45 };
    
    const chartWidth = canvas.width - padding.left - padding.right;
    const chartHeight = canvas.height - padding.top - padding.bottom;

    // Find price range
    const prices = goldPriceData.map(d => d.price);
    const minPrice = Math.min(...prices) - 1;
    const maxPrice = Math.max(...prices) + 1;
    const priceRange = maxPrice - minPrice;

    // Scale functions
    const xScale = (index: number) => padding.left + (index / (goldPriceData.length - 1)) * chartWidth;
    const yScale = (price: number) => padding.top + chartHeight - ((price - minPrice) / priceRange) * chartHeight;

    // Draw background grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;

    // Horizontal grid lines
    for (let i = 0; i <= 4; i++) {
      const y = padding.top + (i / 4) * chartHeight;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(padding.left + chartWidth, y);
      ctx.stroke();
    }

    // Vertical grid lines
    for (let i = 0; i < goldPriceData.length; i += 2) {
      const x = xScale(i);
      ctx.beginPath();
      ctx.moveTo(x, padding.top);
      ctx.lineTo(x, padding.top + chartHeight);
      ctx.stroke();
    }

    // Draw price line with gradient
    const gradient = ctx.createLinearGradient(0, padding.top, 0, padding.top + chartHeight);
    gradient.addColorStop(0, '#FFD700');
    gradient.addColorStop(1, '#DAA520');

    ctx.beginPath();
    goldPriceData.forEach((point, index) => {
      const x = xScale(index);
      const y = yScale(point.price);
      
      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });
    
    ctx.strokeStyle = '#FFD700';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Draw area under the line
    ctx.beginPath();
    goldPriceData.forEach((point, index) => {
      const x = xScale(index);
      const y = yScale(point.price);
      
      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });
    // Close the path to create area
    ctx.lineTo(xScale(goldPriceData.length - 1), padding.top + chartHeight);
    ctx.lineTo(xScale(0), padding.top + chartHeight);
    ctx.closePath();
    
    const areaGradient = ctx.createLinearGradient(0, padding.top, 0, padding.top + chartHeight);
    areaGradient.addColorStop(0, 'rgba(255, 215, 0, 0.3)');
    areaGradient.addColorStop(1, 'rgba(255, 215, 0, 0.05)');
    ctx.fillStyle = areaGradient;
    ctx.fill();

    // Draw data points - responsive size
    ctx.fillStyle = '#FFD700';
    const pointRadius = isMobile ? 3 : 4;
    const pointBorderWidth = isMobile ? 1 : 2;
    
    goldPriceData.forEach((point, index) => {
      const x = xScale(index);
      const y = yScale(point.price);
      
      ctx.beginPath();
      ctx.arc(x, y, pointRadius, 0, 2 * Math.PI);
      ctx.fill();
      
      // Add white border to points
      ctx.strokeStyle = 'white';
      ctx.lineWidth = pointBorderWidth;
      ctx.stroke();
    });

    // Draw axis labels - responsive font size
    ctx.fillStyle = 'white';
    const fontSize = isMobile ? '12px' : isTablet ? '11px' : '10px';
    ctx.font = `${fontSize} Arial`;
    ctx.textAlign = 'center';

    // X-axis labels (show every other month)
    goldPriceData.forEach((point, index) => {
      if (index % 2 === 0) {
        const x = xScale(index);
        const month = point.month.split(' ')[0];
        ctx.fillText(month, x, canvas.height - 8);
      }
    });

    // Y-axis labels
    ctx.textAlign = 'right';
    for (let i = 0; i <= 4; i++) {
      const price = minPrice + (priceRange * (4 - i)) / 4;
      const y = padding.top + (i / 4) * chartHeight;
      ctx.fillText(`$${price.toFixed(0)}`, padding.left - 8, y + 4);
    }

    // Mouse interaction
    const handleMouseMove = (event: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const mouseX = event.clientX - rect.left;
      const mouseY = event.clientY - rect.top;
      
      // Scale coordinates
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const canvasX = mouseX * scaleX;
      const canvasY = mouseY * scaleY;
      
      // Find nearest point
      let nearestPoint: NearestPoint | null = null;
      let minDistance = Infinity;
      
      goldPriceData.forEach((point, index) => {
        const x = xScale(index);
        const y = yScale(point.price);
        const distance = Math.sqrt((canvasX - x) ** 2 + (canvasY - y) ** 2);
        
        if (distance < 20 && distance < minDistance) {
          minDistance = distance;
          nearestPoint = { ...point, index, x: mouseX, y: mouseY };
        }
      });
      
      if (nearestPoint) {
        const { x, y, price, month } = nearestPoint;
        setTooltip({
          show: true,
          x,
          y,
          price,
          month
        });
      } else {
        setTooltip(prev => ({ ...prev, show: false }));
      }
    };
    
    const handleMouseLeave = () => {
      setTooltip(prev => ({ ...prev, show: false }));
    };
    
    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseleave', handleMouseLeave);
    
    return () => {
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mouseleave', handleMouseLeave);
    };
    };

    // Initial draw
    drawChart();

    // Add resize listener
    const handleResize = () => {
      setTimeout(drawChart, 100); // Small delay to ensure container has resized
    };

    window.addEventListener('resize', handleResize);
    
    return () => {
      window.removeEventListener('resize', handleResize);
    };

  }, []);

  return (
    <div 
      ref={containerRef}
      style={{ 
        width: '100%',
        height: '100%',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      <div style={{ flex: 1, position: 'relative' }}>
        <canvas 
          ref={canvasRef}
          style={{ 
            width: '100%', 
            height: '100%',
            cursor: 'crosshair'
          }}
        />
        
        {/* Tooltip */}
        {tooltip.show && (
          <div style={{
            position: 'absolute',
            left: `${tooltip.x}px`,
            top: `${tooltip.y - 45}px`,
            background: 'rgba(0, 0, 0, 0.9)',
            color: 'white',
            padding: '8px 12px',
            borderRadius: '6px',
            fontSize: '11px',
            fontWeight: 'bold',
            pointerEvents: 'none',
            zIndex: 1000,
            whiteSpace: 'nowrap',
            border: '2px solid #FFD700',
            transform: 'translateX(-50%)'
          }}>
            {tooltip.month}: ${tooltip.price.toFixed(2)}
          </div>
        )}
      </div>
      
      {/* Chart label */}
      <div style={{ 
        fontSize: '9px', 
        color: 'white', 
        fontStyle: 'italic', 
        textAlign: 'center',
        paddingTop: '5px',
        height: '20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        GOLD PRICE TREND - Last 12 months (USD/gram)
      </div>
    </div>
  );
}