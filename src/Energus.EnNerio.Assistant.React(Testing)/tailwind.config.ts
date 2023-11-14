import type { Config } from "tailwindcss";

export default {
	darkMode: ["class"],
	content: [
		"./pages/**/*.{ts,tsx}",
		"./components/**/*.{ts,tsx}",
		"./app/**/*.{ts,tsx}",
		"./src/**/*.{ts,tsx}",
	],
	prefix: "",
	theme: {
		container: {
			center: true,
			padding: '2rem',
			screens: {
				'2xl': '1400px'
			}
		},
		extend: {
			fontFamily: {
				'poppins': ['Poppins', 'sans-serif'],
				'inter': ['Inter', 'sans-serif'],
			},
			colors: {
				'dashboard-primary': 'hsl(var(--dashboard-primary))',
				'dashboard-primary-foreground': 'hsl(var(--dashboard-primary-foreground))',
				'dashboard-sidebar': 'hsl(var(--dashboard-sidebar))',
				'dashboard-sidebar-foreground': 'hsl(var(--dashboard-sidebar-foreground))',
				'heatmap-low': 'hsl(var(--heatmap-low))',
				'heatmap-low-medium': 'hsl(var(--heatmap-low-medium))',
				'heatmap-medium': 'hsl(var(--heatmap-medium))',
				'heatmap-medium-high': 'hsl(var(--heatmap-medium-high))',
				'heatmap-high': 'hsl(var(--heatmap-high))',
				'heatmap-alert': 'hsl(var(--heatmap-alert))',
				'heatmap-alert-border': 'hsl(var(--heatmap-alert-border))',
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				primary: {
					DEFAULT: 'hsl(var(--primary))',
					foreground: 'hsl(var(--primary-foreground))'
				},
				secondary: {
					DEFAULT: 'hsl(var(--secondary))',
					foreground: 'hsl(var(--secondary-foreground))'
				},
				destructive: {
					DEFAULT: 'hsl(var(--destructive))',
					foreground: 'hsl(var(--destructive-foreground))'
				},
				muted: {
					DEFAULT: 'hsl(var(--muted))',
					foreground: 'hsl(var(--muted-foreground))'
				},
				accent: {
					DEFAULT: 'hsl(var(--accent))',
					foreground: 'hsl(var(--accent-foreground))'
				},
				popover: {
					DEFAULT: 'hsl(var(--popover))',
					foreground: 'hsl(var(--popover-foreground))'
				},
				card: {
					DEFAULT: 'hsl(var(--card))',
					foreground: 'hsl(var(--card-foreground))'
				},
				sidebar: {
					DEFAULT: 'hsl(var(--sidebar-background))',
					foreground: 'hsl(var(--sidebar-foreground))',
					primary: 'hsl(var(--sidebar-primary))',
					'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
					accent: 'hsl(var(--sidebar-accent))',
					'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
					border: 'hsl(var(--sidebar-border))',
					ring: 'hsl(var(--sidebar-ring))'
				}
			},
			borderRadius: {
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)'
			},
			keyframes: {
				'accordion-down': {
					from: {
						height: '0'
					},
					to: {
						height: 'var(--radix-accordion-content-height)'
					}
				},
				'accordion-up': {
					from: {
						height: 'var(--radix-accordion-content-height)'
					},
					to: {
						height: '0'
					}
				}
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out'
			},
			boxShadow: {
				'widget': '0 12px 32px rgba(15, 23, 42, 0.07)',
				'widget-hover': '0 16px 38px rgba(15, 23, 42, 0.12)',
				'control': '0 1px 2px rgba(15, 23, 42, 0.05)',
			},
			spacing: {
				'control-sm': 'var(--control-height-sm)',
				'control': 'var(--control-height-default)',
				'control-lg': 'var(--control-height-lg)',
			},
			height: {
				'control-sm': 'var(--control-height-sm)',
				'control': 'var(--control-height-default)',
				'control-lg': 'var(--control-height-lg)',
			},
			minHeight: {
				'control-row': '52px',
			},
		}
	},
	plugins: [require("tailwindcss-animate")],
} satisfies Config;
