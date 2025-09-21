import React from 'react';
import { render, screen } from '@testing-library/react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../../../src/components/ui/Card';

describe('Card Component', () => {
  it('renders card with content', () => {
    render(
      <Card>
        <p>Card content</p>
      </Card>
    );
    expect(screen.getByText('Card content')).toBeInTheDocument();
  });

  it('applies default variant classes', () => {
    render(<Card data-testid="card">Default card</Card>);
    const card = screen.getByTestId('card');
    expect(card).toHaveClass('bg-white', 'border', 'border-neutral-200', 'shadow-sm');
  });

  it('applies glass variant classes', () => {
    render(<Card variant="glass" data-testid="card">Glass card</Card>);
    const card = screen.getByTestId('card');
    expect(card).toHaveClass('glass');
  });

  it('applies elevated variant classes', () => {
    render(<Card variant="elevated" data-testid="card">Elevated card</Card>);
    const card = screen.getByTestId('card');
    expect(card).toHaveClass('shadow-lg');
  });

  it('applies padding classes correctly', () => {
    const { rerender } = render(<Card padding="sm" data-testid="card">Small padding</Card>);
    expect(screen.getByTestId('card')).toHaveClass('p-4');

    rerender(<Card padding="md" data-testid="card">Medium padding</Card>);
    expect(screen.getByTestId('card')).toHaveClass('p-6');

    rerender(<Card padding="lg" data-testid="card">Large padding</Card>);
    expect(screen.getByTestId('card')).toHaveClass('p-8');
  });

  it('applies hover effects when specified', () => {
    render(<Card hover data-testid="card">Hover card</Card>);
    expect(screen.getByTestId('card')).toHaveClass('hover:shadow-md', 'hover:-translate-y-1');
  });

  it('applies clickable effects when specified', () => {
    render(<Card clickable data-testid="card">Clickable card</Card>);
    const card = screen.getByTestId('card');
    expect(card).toHaveClass('cursor-pointer', 'hover:shadow-md');
  });
});

describe('Card Subcomponents', () => {
  it('renders CardHeader correctly', () => {
    render(<CardHeader data-testid="header">Header content</CardHeader>);
    const header = screen.getByTestId('header');
    expect(header).toBeInTheDocument();
    expect(header).toHaveClass('mb-4');
  });

  it('renders CardTitle with proper styling', () => {
    render(<CardTitle>Card Title</CardTitle>);
    const title = screen.getByRole('heading', { level: 3 });
    expect(title).toBeInTheDocument();
    expect(title).toHaveClass('text-h4', 'text-primary', 'font-semibold');
  });

  it('renders CardDescription with proper styling', () => {
    render(<CardDescription>Card description</CardDescription>);
    const description = screen.getByText('Card description');
    expect(description).toBeInTheDocument();
    expect(description).toHaveClass('text-body', 'text-secondary');
  });

  it('renders CardContent', () => {
    render(<CardContent data-testid="content">Content</CardContent>);
    expect(screen.getByTestId('content')).toBeInTheDocument();
  });

  it('renders CardFooter with border', () => {
    render(<CardFooter data-testid="footer">Footer content</CardFooter>);
    const footer = screen.getByTestId('footer');
    expect(footer).toBeInTheDocument();
    expect(footer).toHaveClass('mt-4', 'pt-4', 'border-t', 'border-neutral-200');
  });

  it('renders complete card with all subcomponents', () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>Test Card</CardTitle>
          <CardDescription>This is a test card</CardDescription>
        </CardHeader>
        <CardContent>
          <p>Main content goes here</p>
        </CardContent>
        <CardFooter>
          <button>Action</button>
        </CardFooter>
      </Card>
    );

    expect(screen.getByRole('heading', { name: 'Test Card' })).toBeInTheDocument();
    expect(screen.getByText('This is a test card')).toBeInTheDocument();
    expect(screen.getByText('Main content goes here')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Action' })).toBeInTheDocument();
  });
});