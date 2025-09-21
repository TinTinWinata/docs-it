import React, { useState } from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import ResponsiveLayout from '../components/layout/ResponsiveLayout';
import {
  BookOpen,
  Video,
  MessageCircle,
  Mail,
  Search,
  ChevronRight,
  Clock,
  CheckCircle,
  AlertCircle,
  HelpCircle,
  Users,
  Download,
  Star,
  Phone,
  ArrowLeft
} from 'lucide-react';

interface HelpArticle {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedReadTime: number;
  lastUpdated: string;
  featured: boolean;
  relatedArticles?: string[];
}

interface VideoTutorial {
  id: string;
  title: string;
  description: string;
  duration: string;
  thumbnail: string;
  category: string;
  views: number;
  publishedAt: string;
}

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  helpful: number;
  unhelpful: number;
}

interface ContactForm {
  name: string;
  email: string;
  subject: string;
  message: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  category: string;
}

const HelpPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'documentation' | 'videos' | 'faq' | 'contact'>('documentation');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedArticle, setSelectedArticle] = useState<HelpArticle | null>(null);
  const [contactForm, setContactForm] = useState<ContactForm>({
    name: '',
    email: '',
    subject: '',
    message: '',
    priority: 'medium',
    category: 'general'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Mock data
  const helpArticles: HelpArticle[] = [
    {
      id: 'getting-started',
      title: 'Getting Started with Docs.it',
      content: `
# Getting Started with Docs.it

Welcome to Docs.it! This guide will help you understand the basics of creating and managing your documentation.

## Creating Your First Document

1. **Navigate to the Dashboard**: Click on the "Dashboard" link in the sidebar
2. **Click "Create Document"**: You'll find this button in the top-right corner
3. **Choose a Template**: Select from our pre-built templates or start from scratch
4. **Add Content**: Use our intuitive editor to add text, images, and other content
5. **Configure Steps**: Define the workflow steps for your document
6. **Generate Screenshots**: Use our screenshot tool to capture process steps
7. **Review and Publish**: Check your document and publish it when ready

## Key Features

- **Smart Document Creation**: AI-powered assistance for content generation
- **Automated Screenshots**: Capture and annotate screenshots automatically
- **Workflow Management**: Define custom workflows for different document types
- **Collaboration**: Share documents with team members and get feedback
- **Analytics**: Track document performance and user engagement

## Best Practices

- Start with a clear title and description
- Use consistent formatting throughout your document
- Add relevant tags for better organization
- Review and update documents regularly
- Use the preview feature to ensure everything looks correct
      `,
      category: 'getting-started',
      tags: ['basics', 'tutorial', 'new-users'],
      difficulty: 'beginner',
      estimatedReadTime: 5,
      lastUpdated: '2024-01-15',
      featured: true
    },
    {
      id: 'document-organization',
      title: 'Organizing Your Documents',
      content: `
# Document Organization

Learn how to effectively organize your documents using folders, tags, and collections.

## Using Folders

Folders help you group related documents together:

1. **Create Folders**: Navigate to the Organization section and click "New Folder"
2. **Nest Folders**: Create subfolders for better hierarchy
3. **Move Documents**: Drag and drop documents into folders
4. **Share Folders**: Share entire folders with team members

## Tag Management

Tags provide flexible categorization:

- **Create Tags**: Define custom tags for your workflow
- **Apply Tags**: Add multiple tags to each document
- **Filter by Tags**: Quickly find documents using tag filters
- **Smart Tags**: Use AI-suggested tags based on content

## Collections

Collections group documents dynamically:

- **Manual Collections**: Hand-pick documents for specific purposes
- **Smart Collections**: Automatically group based on criteria
- **Dynamic Collections**: Update automatically as documents change

## Bulk Operations

Save time with bulk actions:

- Select multiple documents using checkboxes
- Apply tags, move to folders, or delete in bulk
- Export multiple documents at once
      `,
      category: 'organization',
      tags: ['folders', 'tags', 'collections', 'organization'],
      difficulty: 'intermediate',
      estimatedReadTime: 8,
      lastUpdated: '2024-01-12',
      featured: false
    },
    {
      id: 'analytics-usage',
      title: 'Understanding Your Analytics',
      content: `
# Analytics and Usage Insights

Monitor your document performance and user engagement with comprehensive analytics.

## Key Metrics

- **Document Views**: Track how many times each document is viewed
- **Completion Rates**: See how many users complete your workflows
- **Time Spent**: Understand how users interact with your content
- **Success Rates**: Monitor the effectiveness of your documentation

## Performance Trends

Analyze trends over time:

- **Monthly Trends**: Track document creation and usage patterns
- **Peak Usage Times**: Identify when your documents are most accessed
- **Growth Metrics**: Monitor the growth of your documentation library
- **User Engagement**: See which documents get the most interaction

## Export Options

Export your analytics data:

- **CSV Export**: Raw data for further analysis
- **PDF Reports**: Professional reports for presentations
- **JSON Export**: Machine-readable data for integrations
- **Scheduled Reports**: Set up automatic report delivery

## Custom Dashboards

Create custom analytics dashboards:

- **Widget Configuration**: Choose which metrics to display
- **Date Ranges**: Filter data by specific time periods
- **Comparison Views**: Compare different time periods or document sets
- **Sharing Options**: Share dashboards with team members
      `,
      category: 'analytics',
      tags: ['analytics', 'reports', 'metrics', 'data'],
      difficulty: 'advanced',
      estimatedReadTime: 12,
      lastUpdated: '2024-01-10',
      featured: true
    }
  ];

  const videoTutorials: VideoTutorial[] = [
    {
      id: 'intro-tutorial',
      title: 'Docs.it Overview (5 min)',
      description: 'Quick introduction to Docs.it features and capabilities',
      duration: '5:23',
      thumbnail: '/api/placeholder/320/180',
      category: 'getting-started',
      views: 15420,
      publishedAt: '2024-01-08'
    },
    {
      id: 'document-creation',
      title: 'Creating Your First Document',
      description: 'Step-by-step guide to creating professional documentation',
      duration: '12:45',
      thumbnail: '/api/placeholder/320/180',
      category: 'tutorials',
      views: 8930,
      publishedAt: '2024-01-05'
    },
    {
      id: 'advanced-features',
      title: 'Advanced Features Deep Dive',
      description: 'Explore advanced features and customization options',
      duration: '18:30',
      thumbnail: '/api/placeholder/320/180',
      category: 'advanced',
      views: 5640,
      publishedAt: '2024-01-02'
    }
  ];

  const faqItems: FAQItem[] = [
    {
      id: 'account-creation',
      question: 'How do I create an account?',
      answer: 'Creating an account is simple! Click the "Sign Up" button on our homepage, fill in your email address and create a password. You\'ll receive a confirmation email to verify your account.',
      category: 'account',
      helpful: 234,
      unhelpful: 12
    },
    {
      id: 'pricing-plans',
      question: 'What pricing plans are available?',
      answer: 'We offer three pricing tiers: Free (50 documents/month), Pro ($9/month with unlimited documents), and Enterprise (custom pricing with advanced features). All plans include our core features.',
      category: 'billing',
      helpful: 189,
      unhelpful: 8
    },
    {
      id: 'data-export',
      question: 'Can I export my data?',
      answer: 'Yes! You can export your documents in various formats (PDF, Word, HTML) and export your analytics data as CSV or JSON. Go to Settings → Data Export to download your data.',
      category: 'data',
      helpful: 156,
      unhelpful: 5
    },
    {
      id: 'collaboration',
      question: 'How does team collaboration work?',
      answer: 'Team collaboration allows you to share documents with team members, set permissions, track changes, and leave comments. Upgrade to a Team or Enterprise plan to access collaboration features.',
      category: 'features',
      helpful: 201,
      unhelpful: 15
    },
    {
      id: 'integrations',
      question: 'What integrations are available?',
      answer: 'We integrate with popular tools like Slack, Microsoft Teams, Google Drive, Dropbox, and various project management tools. Check our Integrations page for the full list and setup instructions.',
      category: 'integrations',
      helpful: 167,
      unhelpful: 9
    }
  ];

  const categories = [
    'all',
    'getting-started',
    'organization',
    'analytics',
    'account',
    'billing',
    'features',
    'integrations',
    'troubleshooting'
  ];

  const filteredArticles = helpArticles.filter(article => {
    const matchesSearch = article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         article.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         article.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' || article.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const filteredFAQ = faqItems.filter(item => {
    const matchesSearch = item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.answer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));

    setIsSubmitting(false);
    alert('Support request submitted successfully! We\'ll get back to you within 24 hours.');

    // Reset form
    setContactForm({
      name: '',
      email: '',
      subject: '',
      message: '',
      priority: 'medium',
      category: 'general'
    });
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'text-green-600 bg-green-100';
      case 'intermediate': return 'text-yellow-600 bg-yellow-100';
      case 'advanced': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'low': return 'text-green-600 bg-green-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'high': return 'text-orange-600 bg-orange-100';
      case 'urgent': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  if (selectedArticle) {
    return (
      <ResponsiveLayout
        title={selectedArticle.title}
        subtitle="Help Documentation"
        showSearch={false}
        actions={
          <Button variant="outline" onClick={() => setSelectedArticle(null)}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Help
          </Button>
        }
      >
        <div className="max-w-4xl mx-auto">
          <Card className="p-8">
            <div className="mb-6">
              <div className="flex items-center space-x-4 mb-4">
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getDifficultyColor(selectedArticle.difficulty)}`}>
                  {selectedArticle.difficulty}
                </span>
                <div className="flex items-center text-sm text-gray-500">
                  <Clock className="h-4 w-4 mr-1" />
                  {selectedArticle.estimatedReadTime} min read
                </div>
                <div className="text-sm text-gray-500">
                  Last updated: {new Date(selectedArticle.lastUpdated).toLocaleDateString()}
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mb-6">
                {selectedArticle.tags.map((tag, index) => (
                  <span key={index} className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="prose prose-lg max-w-none">
              <div dangerouslySetInnerHTML={{ __html: selectedArticle.content.replace(/\n/g, '<br>').replace(/#{1,6} /g, '<h$1>').replace(/<h([1-6])>/g, '<h$1 class="text-2xl font-bold mb-4 mt-6">') }} />
            </div>

            {selectedArticle.relatedArticles && selectedArticle.relatedArticles.length > 0 && (
              <div className="mt-8 pt-8 border-t border-gray-200">
                <h3 className="text-lg font-semibold mb-4">Related Articles</h3>
                <div className="space-y-2">
                  {selectedArticle.relatedArticles.map((relatedId, index) => {
                    const related = helpArticles.find(a => a.id === relatedId);
                    return related ? (
                      <button
                        key={index}
                        onClick={() => setSelectedArticle(related)}
                        className="flex items-center justify-between w-full p-3 text-left border border-gray-200 rounded-lg hover:bg-gray-50"
                      >
                        <span className="font-medium">{related.title}</span>
                        <ChevronRight className="h-4 w-4 text-gray-400" />
                      </button>
                    ) : null;
                  })}
                </div>
              </div>
            )}
          </Card>
        </div>
      </ResponsiveLayout>
    );
  }

  return (
    <ResponsiveLayout
      title="Help & Support"
      subtitle="Find answers, tutorials, and get assistance"
      showSearch={true}
      actions={
        <Button variant="outline">
          <Download className="h-4 w-4 mr-2" />
          Download Guide
        </Button>
      }
    >
      {/* Search and Filter */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              type="text"
              placeholder="Search help articles, videos, and FAQ..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {categories.map(category => (
              <option key={category} value={category}>
                {category === 'all' ? 'All Categories' : category.charAt(0).toUpperCase() + category.slice(1).replace('-', ' ')}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200 mb-8">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'documentation', label: 'Documentation', icon: BookOpen },
            { id: 'videos', label: 'Video Tutorials', icon: Video },
            { id: 'faq', label: 'FAQ', icon: HelpCircle },
            { id: 'contact', label: 'Contact Support', icon: MessageCircle }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`group inline-flex items-center py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <tab.icon className={`-ml-0.5 mr-2 h-5 w-5 ${
                activeTab === tab.id ? 'text-blue-500' : 'text-gray-400 group-hover:text-gray-500'
              }`} />
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="min-h-96">
        {activeTab === 'documentation' && (
          <div className="space-y-6">
            {/* Featured Articles */}
            <div className="mb-8">
              <h2 className="text-xl font-semibold mb-4">Featured Articles</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {helpArticles.filter(article => article.featured).map((article) => (
                  <Card key={article.id} className="p-6 cursor-pointer hover:shadow-md transition-shadow" onClick={() => setSelectedArticle(article)}>
                    <div className="flex items-start justify-between mb-3">
                      <Star className="h-5 w-5 text-yellow-500 flex-shrink-0" />
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(article.difficulty)}`}>
                        {article.difficulty}
                      </span>
                    </div>
                    <h3 className="font-semibold mb-2">{article.title}</h3>
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                      {article.content.substring(0, 150)}...
                    </p>
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <div className="flex items-center">
                        <Clock className="h-3 w-3 mr-1" />
                        {article.estimatedReadTime} min
                      </div>
                      <ChevronRight className="h-4 w-4" />
                    </div>
                  </Card>
                ))}
              </div>
            </div>

            {/* All Articles */}
            <div>
              <h2 className="text-xl font-semibold mb-4">All Articles</h2>
              {filteredArticles.length === 0 ? (
                <Card className="p-8 text-center">
                  <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No articles found matching your search criteria.</p>
                </Card>
              ) : (
                <div className="space-y-4">
                  {filteredArticles.map((article) => (
                    <Card key={article.id} className="p-6 cursor-pointer hover:shadow-md transition-shadow" onClick={() => setSelectedArticle(article)}>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="font-semibold">{article.title}</h3>
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(article.difficulty)}`}>
                              {article.difficulty}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                            {article.content.substring(0, 150)}...
                          </p>
                          <div className="flex items-center space-x-4 text-xs text-gray-500">
                            <div className="flex items-center">
                              <Clock className="h-3 w-3 mr-1" />
                              {article.estimatedReadTime} min read
                            </div>
                            <div className="flex flex-wrap gap-1">
                              {article.tags.slice(0, 3).map((tag, index) => (
                                <span key={index} className="inline-flex items-center px-2 py-1 rounded-full bg-gray-100 text-gray-700">
                                  {tag}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                        <ChevronRight className="h-5 w-5 text-gray-400 flex-shrink-0 ml-4" />
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'videos' && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold mb-4">Video Tutorials</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {videoTutorials.map((video) => (
                <Card key={video.id} className="overflow-hidden">
                  <div className="relative">
                    <div className="w-full h-48 bg-gray-200 flex items-center justify-center">
                      <Video className="h-16 w-16 text-gray-400" />
                    </div>
                    <div className="absolute bottom-2 right-2 bg-black bg-opacity-75 text-white text-xs px-2 py-1 rounded">
                      {video.duration}
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold mb-2">{video.title}</h3>
                    <p className="text-sm text-gray-600 mb-3">{video.description}</p>
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <div className="flex items-center">
                        <Users className="h-3 w-3 mr-1" />
                        {video.views.toLocaleString()} views
                      </div>
                      <span>{new Date(video.publishedAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'faq' && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold mb-4">Frequently Asked Questions</h2>
            {filteredFAQ.length === 0 ? (
              <Card className="p-8 text-center">
                <HelpCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No FAQ items found matching your search criteria.</p>
              </Card>
            ) : (
              <div className="space-y-4">
                {filteredFAQ.map((item) => (
                  <Card key={item.id} className="p-6">
                    <h3 className="font-semibold mb-3">{item.question}</h3>
                    <p className="text-gray-700 mb-4">{item.answer}</p>
                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <span className="inline-flex items-center px-2 py-1 rounded-full bg-gray-100 text-gray-700">
                        {item.category}
                      </span>
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center">
                          <CheckCircle className="h-4 w-4 text-green-500 mr-1" />
                          {item.helpful} found helpful
                        </div>
                        <div className="flex items-center">
                          <AlertCircle className="h-4 w-4 text-red-500 mr-1" />
                          {item.unhelpful} found unhelpful
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'contact' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Contact Form */}
            <div>
              <Card className="p-6">
                <h2 className="text-xl font-semibold mb-6">Contact Support</h2>
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                    <Input
                      type="text"
                      value={contactForm.name}
                      onChange={(e) => setContactForm({...contactForm, name: e.target.value})}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                    <Input
                      type="email"
                      value={contactForm.email}
                      onChange={(e) => setContactForm({...contactForm, email: e.target.value})}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                    <select
                      value={contactForm.category}
                      onChange={(e) => setContactForm({...contactForm, category: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="general">General Inquiry</option>
                      <option value="technical">Technical Support</option>
                      <option value="billing">Billing Question</option>
                      <option value="feature">Feature Request</option>
                      <option value="bug">Bug Report</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
                    <div className="flex space-x-2">
                      {(['low', 'medium', 'high', 'urgent'] as const).map((priority) => (
                        <button
                          key={priority}
                          type="button"
                          onClick={() => setContactForm({...contactForm, priority})}
                          className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                            contactForm.priority === priority
                              ? getPriorityColor(priority)
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                        >
                          {priority.charAt(0).toUpperCase() + priority.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
                    <Input
                      type="text"
                      value={contactForm.subject}
                      onChange={(e) => setContactForm({...contactForm, subject: e.target.value})}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Message</label>
                    <textarea
                      value={contactForm.message}
                      onChange={(e) => setContactForm({...contactForm, message: e.target.value})}
                      rows={6}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                  </div>

                  <Button type="submit" disabled={isSubmitting} className="w-full">
                    {isSubmitting ? 'Sending...' : 'Send Message'}
                  </Button>
                </form>
              </Card>
            </div>

            {/* Contact Information */}
            <div className="space-y-6">
              <Card className="p-6">
                <h3 className="font-semibold mb-4">Support Hours</h3>
                <div className="space-y-2 text-sm text-gray-600">
                  <p><strong>Monday - Friday:</strong> 9:00 AM - 6:00 PM EST</p>
                  <p><strong>Saturday:</strong> 10:00 AM - 4:00 PM EST</p>
                  <p><strong>Sunday:</strong> Closed</p>
                  <p className="mt-3 text-xs text-gray-500">
                    Response time: Within 24 hours for priority requests
                  </p>
                </div>
              </Card>

              <Card className="p-6">
                <h3 className="font-semibold mb-4">Other Ways to Reach Us</h3>
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <Mail className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="font-medium">Email Support</p>
                      <p className="text-sm text-gray-600">support@docs.it</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <Phone className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="font-medium">Phone Support</p>
                      <p className="text-sm text-gray-600">+1 (555) 123-4567</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <MessageCircle className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="font-medium">Live Chat</p>
                      <p className="text-sm text-gray-600">Available during business hours</p>
                    </div>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <h3 className="font-semibold mb-4">Emergency Support</h3>
                <p className="text-sm text-gray-600 mb-4">
                  For urgent issues affecting your production environment, please mark your request as "urgent" and we'll prioritize your response.
                </p>
                <Button variant="outline" size="sm" className="w-full">
                  <Phone className="h-4 w-4 mr-2" />
                  Emergency Hotline
                </Button>
              </Card>
            </div>
          </div>
        )}
      </div>
    </ResponsiveLayout>
  );
};

export default HelpPage;