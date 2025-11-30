import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { format } from 'date-fns';
import { Search, Plus, Edit2, Trash2, Eye, FileText, BookOpen, Globe } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AdminSidebar from '@/components/admin/AdminSidebar';
import AnimatedButton from '@/components/ui/AnimatedButton';
import { toast } from 'sonner';
import ReactQuill from 'react-quill';

const emptyPage = {
    title: '',
    slug: '',
    type: 'page',
    content: '',
    excerpt: '',
    featured_image: '',
    status: 'draft',
    meta_title: '',
    meta_description: '',
    order: 0
};

export default function AdminContent() {
    const queryClient = useQueryClient();
    const [search, setSearch] = useState('');
    const [typeFilter, setTypeFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');
    const [dialogOpen, setDialogOpen] = useState(false);
    const [currentPage, setCurrentPage] = useState(null);
    const [activeTab, setActiveTab] = useState('pages');

    const { data: pages = [], isLoading } = useQuery({
        queryKey: ['content-pages'],
        queryFn: () => base44.entities.ContentPage.list('-updated_date', 200),
    });

    const createMutation = useMutation({
        mutationFn: (data) => base44.entities.ContentPage.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries(['content-pages']);
            toast.success('Page created');
            setDialogOpen(false);
        },
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => base44.entities.ContentPage.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries(['content-pages']);
            toast.success('Page updated');
            setDialogOpen(false);
        },
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => base44.entities.ContentPage.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries(['content-pages']);
            toast.success('Page deleted');
        },
    });

    const staticPages = pages.filter(p => p.type === 'page');
    const blogPosts = pages.filter(p => p.type === 'blog');

    const filteredPages = pages.filter(p => {
        const matchesSearch = p.title?.toLowerCase().includes(search.toLowerCase()) ||
            p.slug?.toLowerCase().includes(search.toLowerCase());
        const matchesType = typeFilter === 'all' || p.type === typeFilter;
        const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
        return matchesSearch && matchesType && matchesStatus;
    });

    const openEditor = (page = null) => {
        setCurrentPage(page ? { ...page } : { ...emptyPage, type: activeTab === 'blog' ? 'blog' : 'page' });
        setDialogOpen(true);
    };

    const handleSave = () => {
        if (!currentPage.title || !currentPage.slug) {
            toast.error('Title and slug are required');
            return;
        }
        if (currentPage.id) {
            updateMutation.mutate({ id: currentPage.id, data: currentPage });
        } else {
            createMutation.mutate(currentPage);
        }
    };

    const generateSlug = (title) => {
        return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    };

    const statusColors = {
        draft: 'bg-yellow-500/20 text-yellow-400',
        published: 'bg-green-500/20 text-green-400',
    };

    return (
        <div className="min-h-screen bg-zinc-950">
            <AdminSidebar />

            <main className="ml-64 p-8">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-white">Content Management</h1>
                        <p className="text-white/60">Manage static pages and blog posts</p>
                    </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-4 gap-4 mb-8">
                    <div className="bg-zinc-900 border border-white/10 rounded-xl p-4">
                        <FileText className="w-6 h-6 text-yellow-500 mb-2" />
                        <p className="text-2xl font-bold text-white">{staticPages.length}</p>
                        <p className="text-white/60 text-sm">Static Pages</p>
                    </div>
                    <div className="bg-zinc-900 border border-white/10 rounded-xl p-4">
                        <BookOpen className="w-6 h-6 text-blue-400 mb-2" />
                        <p className="text-2xl font-bold text-white">{blogPosts.length}</p>
                        <p className="text-white/60 text-sm">Blog Posts</p>
                    </div>
                    <div className="bg-zinc-900 border border-white/10 rounded-xl p-4">
                        <Globe className="w-6 h-6 text-green-400 mb-2" />
                        <p className="text-2xl font-bold text-white">{pages.filter(p => p.status === 'published').length}</p>
                        <p className="text-white/60 text-sm">Published</p>
                    </div>
                    <div className="bg-zinc-900 border border-white/10 rounded-xl p-4">
                        <Edit2 className="w-6 h-6 text-orange-400 mb-2" />
                        <p className="text-2xl font-bold text-white">{pages.filter(p => p.status === 'draft').length}</p>
                        <p className="text-white/60 text-sm">Drafts</p>
                    </div>
                </div>

                <Tabs value={activeTab} onValueChange={setActiveTab}>
                    <div className="flex items-center justify-between mb-6">
                        <TabsList className="bg-white/5">
                            <TabsTrigger value="pages" className="data-[state=active]:bg-yellow-500 data-[state=active]:text-black">
                                Static Pages
                            </TabsTrigger>
                            <TabsTrigger value="blog" className="data-[state=active]:bg-yellow-500 data-[state=active]:text-black">
                                Blog Posts
                            </TabsTrigger>
                        </TabsList>
                        <AnimatedButton onClick={() => openEditor()}>
                            <Plus className="w-4 h-4 mr-2" />
                            Add {activeTab === 'pages' ? 'Page' : 'Post'}
                        </AnimatedButton>
                    </div>

                    {/* Filters */}
                    <div className="flex gap-4 mb-6">
                        <div className="relative flex-1 max-w-md">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                            <Input
                                placeholder="Search content..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-12 bg-white/5 border-white/10 text-white"
                            />
                        </div>
                        <Select value={statusFilter} onValueChange={setStatusFilter}>
                            <SelectTrigger className="w-36 bg-white/5 border-white/10 text-white">
                                <SelectValue placeholder="Status" />
                            </SelectTrigger>
                            <SelectContent className="bg-zinc-800 border-white/10">
                                <SelectItem value="all">All Status</SelectItem>
                                <SelectItem value="draft">Draft</SelectItem>
                                <SelectItem value="published">Published</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <TabsContent value="pages">
                        <ContentTable
                            items={filteredPages.filter(p => p.type === 'page')}
                            isLoading={isLoading}
                            onEdit={openEditor}
                            onDelete={(id) => deleteMutation.mutate(id)}
                            statusColors={statusColors}
                        />
                    </TabsContent>

                    <TabsContent value="blog">
                        <ContentTable
                            items={filteredPages.filter(p => p.type === 'blog')}
                            isLoading={isLoading}
                            onEdit={openEditor}
                            onDelete={(id) => deleteMutation.mutate(id)}
                            statusColors={statusColors}
                            showExcerpt
                        />
                    </TabsContent>
                </Tabs>

                {/* Editor Dialog */}
                <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                    <DialogContent className="bg-zinc-900 border-white/10 text-white max-w-4xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle>{currentPage?.id ? 'Edit' : 'Create'} {currentPage?.type === 'blog' ? 'Blog Post' : 'Page'}</DialogTitle>
                        </DialogHeader>

                        {currentPage && (
                            <div className="space-y-6 py-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <Label className="text-white/60">Title *</Label>
                                        <Input
                                            value={currentPage.title}
                                            onChange={(e) => {
                                                const title = e.target.value;
                                                setCurrentPage({
                                                    ...currentPage,
                                                    title,
                                                    slug: currentPage.slug || generateSlug(title)
                                                });
                                            }}
                                            className="bg-white/5 border-white/10 text-white mt-1"
                                        />
                                    </div>
                                    <div>
                                        <Label className="text-white/60">URL Slug *</Label>
                                        <Input
                                            value={currentPage.slug}
                                            onChange={(e) => setCurrentPage({ ...currentPage, slug: e.target.value })}
                                            className="bg-white/5 border-white/10 text-white mt-1"
                                        />
                                    </div>
                                </div>

                                {currentPage.type === 'blog' && (
                                    <div>
                                        <Label className="text-white/60">Excerpt</Label>
                                        <Textarea
                                            value={currentPage.excerpt || ''}
                                            onChange={(e) => setCurrentPage({ ...currentPage, excerpt: e.target.value })}
                                            className="bg-white/5 border-white/10 text-white mt-1"
                                            rows={2}
                                        />
                                    </div>
                                )}

                                <div>
                                    <Label className="text-white/60">Featured Image URL</Label>
                                    <Input
                                        value={currentPage.featured_image || ''}
                                        onChange={(e) => setCurrentPage({ ...currentPage, featured_image: e.target.value })}
                                        className="bg-white/5 border-white/10 text-white mt-1"
                                        placeholder="https://..."
                                    />
                                </div>

                                <div>
                                    <Label className="text-white/60">Content</Label>
                                    <div className="mt-1 bg-white rounded-lg">
                                        <ReactQuill
                                            theme="snow"
                                            value={currentPage.content || ''}
                                            onChange={(content) => setCurrentPage({ ...currentPage, content })}
                                            className="text-black"
                                            style={{ minHeight: '200px' }}
                                        />
                                    </div>
                                </div>

                                {/* SEO */}
                                <div className="border-t border-white/10 pt-4">
                                    <h4 className="text-white font-semibold mb-4">SEO Settings</h4>
                                    <div className="space-y-4">
                                        <div>
                                            <Label className="text-white/60">Meta Title</Label>
                                            <Input
                                                value={currentPage.meta_title || ''}
                                                onChange={(e) => setCurrentPage({ ...currentPage, meta_title: e.target.value })}
                                                className="bg-white/5 border-white/10 text-white mt-1"
                                            />
                                        </div>
                                        <div>
                                            <Label className="text-white/60">Meta Description</Label>
                                            <Textarea
                                                value={currentPage.meta_description || ''}
                                                onChange={(e) => setCurrentPage({ ...currentPage, meta_description: e.target.value })}
                                                className="bg-white/5 border-white/10 text-white mt-1"
                                                rows={2}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between pt-4 border-t border-white/10">
                                    <div className="flex items-center gap-2">
                                        <Switch
                                            checked={currentPage.status === 'published'}
                                            onCheckedChange={(checked) => setCurrentPage({ ...currentPage, status: checked ? 'published' : 'draft' })}
                                        />
                                        <Label className="text-white">Published</Label>
                                    </div>
                                    <div className="flex gap-3">
                                        <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
                                        <AnimatedButton onClick={handleSave}>
                                            {currentPage.id ? 'Update' : 'Create'}
                                        </AnimatedButton>
                                    </div>
                                </div>
                            </div>
                        )}
                    </DialogContent>
                </Dialog>
            </main>
        </div>
    );
}

function ContentTable({ items, isLoading, onEdit, onDelete, statusColors, showExcerpt }) {
    return (
        <div className="bg-zinc-900 border border-white/10 rounded-2xl overflow-hidden">
            <table className="w-full">
                <thead>
                    <tr className="border-b border-white/10">
                        <th className="text-left p-4 text-white/60 font-medium">Title</th>
                        <th className="text-left p-4 text-white/60 font-medium">Slug</th>
                        {showExcerpt && <th className="text-left p-4 text-white/60 font-medium">Excerpt</th>}
                        <th className="text-left p-4 text-white/60 font-medium">Status</th>
                        <th className="text-left p-4 text-white/60 font-medium">Updated</th>
                        <th className="text-left p-4 text-white/60 font-medium">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {isLoading ? (
                        [...Array(3)].map((_, i) => (
                            <tr key={i} className="border-b border-white/5">
                                <td colSpan={showExcerpt ? 6 : 5} className="p-4">
                                    <div className="h-10 bg-white/5 rounded animate-pulse" />
                                </td>
                            </tr>
                        ))
                    ) : items.length === 0 ? (
                        <tr>
                            <td colSpan={showExcerpt ? 6 : 5} className="p-8 text-center text-white/40">
                                No content found
                            </td>
                        </tr>
                    ) : (
                        items.map((item) => (
                            <tr key={item.id} className="border-b border-white/5 hover:bg-white/5">
                                <td className="p-4">
                                    <p className="text-white font-medium">{item.title}</p>
                                </td>
                                <td className="p-4 text-white/60">/{item.slug}</td>
                                {showExcerpt && (
                                    <td className="p-4 text-white/60 text-sm max-w-xs truncate">
                                        {item.excerpt}
                                    </td>
                                )}
                                <td className="p-4">
                                    <Badge className={statusColors[item.status]}>{item.status}</Badge>
                                </td>
                                <td className="p-4 text-white/60 text-sm">
                                    {item.updated_date && format(new Date(item.updated_date), 'MMM d, yyyy')}
                                </td>
                                <td className="p-4">
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => onEdit(item)}
                                            className="p-2 text-white/40 hover:text-white transition-colors"
                                        >
                                            <Edit2 className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => onDelete(item.id)}
                                            className="p-2 text-white/40 hover:text-red-400 transition-colors"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
}