// Theme utilities for Vibe - provides consistent theming across charts and components
// Integrates with Monday.com theme (light/dark/night modes)

/**
 * Detect if dark mode is currently active
 * Checks multiple sources for reliable detection
 * @returns {boolean} - True if dark mode is active
 */
const isDarkMode = () => {
  const htmlElement = document.documentElement;
  
  // Check multiple sources for dark mode detection
  const colorScheme = window.getComputedStyle(htmlElement).colorScheme;
  const dataTheme = htmlElement.getAttribute('data-theme');
  const hasDarkClass = htmlElement.classList.contains('dark');
  const hasLightClass = htmlElement.classList.contains('light');
  
  // Prioritize explicit class-based detection
  if (hasDarkClass && !hasLightClass) {
    return true;
  }
  if (hasLightClass && !hasDarkClass) {
    return false;
  }
  
  // Fallback to colorScheme or data-theme
  return colorScheme === 'dark' || dataTheme === 'dark';
};

/**
 * Get color values that adapt to current theme
 * @returns {Object} - Color values for current theme
 */
const getThemeColors = () => {
  const dark = isDarkMode();
  
  return {
    // Text colors
    text: dark ? '#D1D5DB' : '#4B5563',
    textMuted: dark ? '#9CA3AF' : '#6B7280',
    
    // Background colors
    background: dark ? '#1F2937' : '#FFFFFF',
    backgroundMuted: dark ? '#111827' : '#F9FAFB',
    
    // Grid and axis
    grid: dark ? '#374151' : '#E5E7EB',
    axis: dark ? '#4B5563' : '#9CA3AF',
    
    // Border colors
    border: dark ? '#374151' : '#D1D5DB',
    
    // Chart-specific
    tooltip: {
      background: dark ? '#1F2937' : '#FFFFFF',
      text: dark ? '#F3F4F6' : '#111827',
      border: dark ? '#4B5563' : '#D1D5DB'
    }
  };
};

/**
 * Generate Nivo chart theme based on current mode
 * @returns {Object} - Nivo theme configuration
 */
const getNivoTheme = () => {
  const colors = getThemeColors();
  
  return {
    background: 'transparent', // Let Chakra handle background
    text: {
      fontSize: 12,
      fill: colors.text,
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif'
    },
    axis: {
      domain: {
        line: {
          stroke: colors.axis,
          strokeWidth: 1
        }
      },
      ticks: {
        line: {
          stroke: colors.axis,
          strokeWidth: 1
        },
        text: {
          fontSize: 11,
          fill: colors.textMuted
        }
      },
      legend: {
        text: {
          fontSize: 12,
          fill: colors.text,
          fontWeight: 500
        }
      }
    },
    grid: {
      line: {
        stroke: colors.grid,
        strokeWidth: 1
      }
    },
    legends: {
      text: {
        fontSize: 11,
        fill: colors.text
      }
    },
    labels: {
      text: {
        fontSize: 11,
        fill: colors.text,
        fontWeight: 500
      }
    },
    tooltip: {
      container: {
        background: colors.tooltip.background,
        color: colors.tooltip.text,
        fontSize: 12,
        borderRadius: '4px',
        boxShadow: '0 3px 9px rgba(0, 0, 0, 0.5)',
        border: `1px solid ${colors.tooltip.border}`,
        padding: '8px 12px'
      }
    },
    annotations: {
      text: {
        fontSize: 11,
        fill: colors.text
      },
      link: {
        stroke: colors.border,
        strokeWidth: 1
      },
      outline: {
        stroke: colors.border,
        strokeWidth: 1
      }
    }
  };
};

/**
 * Get Chakra semantic color tokens for current theme
 * Useful for components that use Chakra's color system
 * @returns {Object} - Semantic color mappings
 */
const getSemanticColors = () => {
  const dark = isDarkMode();
  
  return {
    // Foreground (text)
    fg: dark ? 'gray.100' : 'gray.900',
    'fg.muted': dark ? 'gray.400' : 'gray.600',
    'fg.subtle': dark ? 'gray.500' : 'gray.500',
    
    // Background
    bg: dark ? 'gray.900' : 'white',
    'bg.subtle': dark ? 'gray.800' : 'gray.50',
    'bg.muted': dark ? 'gray.700' : 'gray.100',
    
    // Border
    border: dark ? 'gray.700' : 'gray.200',
    'border.muted': dark ? 'gray.600' : 'gray.300'
  };
};

/**
 * Watch for theme changes and call callback
 * @param {Function} callback - Function to call when theme changes
 * @returns {Function} - Cleanup function to stop watching
 */
const watchThemeChanges = (callback) => {
  const observer = new MutationObserver(() => {
    callback(isDarkMode());
  });
  
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['style', 'class', 'data-theme', 'data-color-mode']
  });
  
  return () => observer.disconnect();
};

/**
 * Get responsive values for chart dimensions
 * @param {string} size - Size variant ('sm', 'md', 'lg')
 * @returns {Object} - Dimension values
 */
const getChartDimensions = (size = 'md') => {
  const dimensions = {
    sm: {
      height: 280,
      margin: { top: 20, right: 20, bottom: 40, left: 40 }
    },
    md: {
      height: 360,
      margin: { top: 30, right: 30, bottom: 50, left: 50 }
    },
    lg: {
      height: 480,
      margin: { top: 40, right: 40, bottom: 60, left: 60 }
    }
  };
  
  return dimensions[size] || dimensions.md;
};

/**
 * Export all utilities as vibeThemeUtils
 */
export const vibeThemeUtils = {
  isDarkMode,
  getThemeColors,
  getNivoTheme,
  getSemanticColors,
  watchThemeChanges,
  getChartDimensions
};

// Default export for convenience
export default vibeThemeUtils;