import React, { useLayoutEffect, useRef, useState } from 'react';
import { Box, Breadcrumbs, Link } from '@mui/material';
import * as am5 from '@amcharts/amcharts5';
import * as am5hierarchy from '@amcharts/amcharts5/hierarchy';
import am5themes_Animated from '@amcharts/amcharts5/themes/Animated';

function formatBytes(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

function TreemapChart({ data }) {
  const chartRef = useRef(null);
  const rootRef = useRef(null);
  const seriesRef = useRef(null);
  const [currentData, setCurrentData] = useState(data);
  const [pathHistory, setPathHistory] = useState([{ name: 'Root', data }]);

  useLayoutEffect(() => {
    // Don't create if ref is not ready or root already exists
    if (!chartRef.current || rootRef.current) {
      return;
    }

    // Create root element
    const root = am5.Root.new(chartRef.current);
    rootRef.current = root;

    // Set themes
    root.setThemes([am5themes_Animated.new(root)]);

    // Create wrapper container
    const container = root.container.children.push(
      am5.Container.new(root, {
        width: am5.percent(100),
        height: am5.percent(100),
        layout: root.verticalLayout,
      })
    );

    // Create series
    const series = container.children.push(
      am5hierarchy.Treemap.new(root, {
        singleBranchOnly: false,
        downDepth: 1,
        upDepth: 0,
        initialDepth: 10,
        valueField: 'value',
        categoryField: 'name',
        childDataField: 'children',
        nodePaddingOuter: 4,
        nodePaddingInner: 4,
        nodePaddingTop: 25,
      })
    );

    seriesRef.current = series;

    // Configure rectangles
    series.rectangles.template.setAll({
      strokeWidth: 2,
      stroke: am5.color(0xffffff),
    });

    // Add labels for leaf nodes (files and folders without children shown)
    series.labels.template.setAll({
      fontSize: 12,
      fill: am5.color(0x000000),
      oversizedBehavior: 'truncate',
      textAlign: 'center',
      centerX: am5.percent(50),
      centerY: am5.percent(50),
    });

    // Configure parent (higher-level) node labels - check if it exists first
    if (series.labels.template) {
      series.labels.template.setAll({
        fontSize: 13,
        fontWeight: 'bold',
        fill: am5.color(0x333333),
        oversizedBehavior: 'truncate',
      });
    }

    // Configure tooltips
    series.rectangles.template.set(
      'tooltipText',
      '{name}\nSize: {valueFormatted}\nItems: {childCount}'
    );

    // Format values in tooltips
    series.rectangles.template.adapters.add('tooltipText', (text, target) => {
      const dataItem = target.dataItem;
      if (dataItem) {
        const value = dataItem.get('value');
        const name = dataItem.get('name');
        const children = dataItem.get('children');
        const childCount = children ? children.length : 0;
        return `${name}\nSize: ${formatBytes(value)}${childCount > 0 ? `\nItems: ${childCount}` : ''}`;
      }
      return text;
    });

    // Color based on value
    series.rectangles.template.adapters.add('fill', (fill, target) => {
      const dataItem = target.dataItem;
      if (dataItem) {
        const value = dataItem.get('value', 0);
        const maxValue = series.getPrivate('valueHigh', 1);
        const percent = value / maxValue;

        // Color gradient from light to dark based on size
        // Array of colors from light blue to dark blue
        const colors = [
          0x90CAF9, // Light blue
          0x64B5F6,
          0x42A5F5,
          0x2196F3, // Medium blue
          0x1E88E5,
          0x1976D2,
          0x1565C0, // Dark blue
        ];

        // Select color based on percent
        const colorIndex = Math.min(Math.floor(percent * colors.length), colors.length - 1);
        return am5.color(colors[colorIndex]);
      }
      return fill;
    });

    // Add parent node labels (for folders containing children)
    series.rectangles.template.adapters.add('fillOpacity', (fillOpacity, target) => {
      const dataItem = target.dataItem;
      if (dataItem && dataItem.get('children') && dataItem.get('children').length > 0) {
        // Make parent nodes slightly darker
        return 0.8;
      }
      return 1;
    });

    // Add text label for parent nodes at top-left
    series.rectangles.template.events.on('dataitemchanged', (ev) => {
      const dataItem = ev.target.dataItem;
      if (dataItem && dataItem.get('children') && dataItem.get('children').length > 0) {
        const rectangle = dataItem.get('rectangle');
        if (rectangle) {
          // Create a label for parent node
          const label = am5.Label.new(root, {
            text: dataItem.get('name'),
            fontSize: 11,
            fontWeight: 'bold',
            fill: am5.color(0xffffff),
            x: 5,
            y: 5,
            oversizedBehavior: 'truncate',
            maxWidth: rectangle.width() - 10,
          });
          rectangle.children.push(label);
        }
      }
    });

    // Handle clicks to navigate into folders
    series.rectangles.template.events.on('click', (ev) => {
      const dataItem = ev.target.dataItem;
      if (dataItem) {
        const nodeData = dataItem.dataContext;
        if (nodeData.children && nodeData.children.length > 0) {
          setCurrentData(nodeData.originalData);
          setPathHistory((prev) => [
            ...prev,
            { name: nodeData.name, data: nodeData.originalData },
          ]);
        }
      }
    });

    // Cleanup
    return () => {
      root.dispose();
      rootRef.current = null;
      seriesRef.current = null;
    };
  }, []);

  // Update chart data when currentData changes
  useLayoutEffect(() => {
    if (seriesRef.current && currentData) {
      const transformData = (node) => {
        if (!node || !node.name) {
          return { name: 'Unknown', value: 0, children: [] };
        }

        const result = {
          name: node.name,
          value: node.size || 0,
          originalData: node,
        };

        if (node.children && node.children.length > 0) {
          result.children = node.children
            .map(transformData)
            .filter((child) => child.value > 0);
        }

        return result;
      };

      const chartData = transformData(currentData);
      seriesRef.current.data.setAll([chartData]);
    }
  }, [currentData]);

  const handleBreadcrumbClick = (index) => {
    const newHistory = pathHistory.slice(0, index + 1);
    setPathHistory(newHistory);
    setCurrentData(newHistory[newHistory.length - 1].data);
  };

  return (
    <Box sx={{ height: 'calc(100% - 50px)' }}>
      <Breadcrumbs aria-label="breadcrumb" sx={{ mb: 2 }}>
        {pathHistory.map((item, index) => (
          <Link
            key={index}
            underline="hover"
            color={index === pathHistory.length - 1 ? 'text.primary' : 'inherit'}
            onClick={() => handleBreadcrumbClick(index)}
            sx={{ cursor: 'pointer' }}
          >
            {item.name}
          </Link>
        ))}
      </Breadcrumbs>

      <div
        ref={chartRef}
        style={{
          width: '100%',
          height: 'calc(100% - 40px)',
        }}
      />
    </Box>
  );
}

export default TreemapChart;
