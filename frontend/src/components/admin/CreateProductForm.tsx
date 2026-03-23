"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";

interface Category {
  id: string;
  name: string;
}

export function CreateProductForm({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    price: "",
    originalPrice: "",
    description: "",
    stock: "10",
    categoryId: "",
    isLabCertified: false,
    images: "", // comma separated
    benefits: "", // comma separated
    zodiacCompatibility: "", // comma separated
    productType: "product",
    howToWearBestDay: "",
    howToWearBestTime: "",
    howToWearMantra: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        ...formData,
        price: parseFloat(formData.price),
        originalPrice: formData.originalPrice ? parseFloat(formData.originalPrice) : undefined,
        stock: parseInt(formData.stock, 10),
        images: formData.images.split(",").map(i => i.trim()).filter(Boolean),
        benefits: formData.benefits.split(",").map(b => b.trim()).filter(Boolean),
        zodiacCompatibility: formData.zodiacCompatibility.split(",").map(z => z.trim()).filter(Boolean),
      };

      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to create product");
      }

      toast.success("Product created successfully");
      router.push("/admin/products");
      router.refresh();
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 pb-12">
      {/* Basic Details */}
      <Card className="border-border shadow-sm">
        <CardContent className="p-6 space-y-6">
          <h3 className="font-serif text-xl font-bold">Basic Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Title *</label>
              <Input required name="title" value={formData.title} onChange={handleChange} placeholder="e.g. Natural Ruby Gemstone" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Slug (URL) *</label>
              <Input required name="slug" value={formData.slug} onChange={handleChange} placeholder="e.g. natural-ruby-gemstone" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Price ($/₹) *</label>
              <Input required type="number" step="0.01" name="price" value={formData.price} onChange={handleChange} placeholder="99.99" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Original Price</label>
              <Input type="number" step="0.01" name="originalPrice" value={formData.originalPrice} onChange={handleChange} placeholder="149.99" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Stock *</label>
              <Input required type="number" name="stock" value={formData.stock} onChange={handleChange} placeholder="10" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Category</label>
              <select 
                name="categoryId" 
                value={formData.categoryId} 
                onChange={handleChange}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
              >
                <option value="">Select a category</option>
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Description</label>
            <Textarea name="description" value={formData.description} onChange={handleChange} rows={4} placeholder="Product description..." />
          </div>
        </CardContent>
      </Card>

      {/* Media & Attributes */}
      <Card className="border-border shadow-sm">
        <CardContent className="p-6 space-y-6">
          <h3 className="font-serif text-xl font-bold">Media & Attributes</h3>
          <div className="space-y-2">
            <label className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Images (Comma separated URLs)</label>
            <Textarea name="images" value={formData.images} onChange={handleChange} rows={3} placeholder="https://example.com/image1.jpg, https://example.com/image2.jpg" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Benefits (Comma separated)</label>
            <Input name="benefits" value={formData.benefits} onChange={handleChange} placeholder="Wealth, Health, Prosperity" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Zodiac Compatibility (Comma separated)</label>
            <Input name="zodiacCompatibility" value={formData.zodiacCompatibility} onChange={handleChange} placeholder="Leo, Aries" />
          </div>
          <div className="flex items-center gap-3 pt-2">
            <Switch 
               checked={formData.isLabCertified} 
               onCheckedChange={(checked) => setFormData({ ...formData, isLabCertified: checked })} 
            />
            <label className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Lab Certified</label>
          </div>
        </CardContent>
      </Card>

      {/* How To Wear */}
      <Card className="border-border shadow-sm">
        <CardContent className="p-6 space-y-6">
          <h3 className="font-serif text-xl font-bold">How To Wear Guide</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Best Day</label>
              <Input name="howToWearBestDay" value={formData.howToWearBestDay} onChange={handleChange} placeholder="e.g. Sunday Morning" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Best Time</label>
              <Input name="howToWearBestTime" value={formData.howToWearBestTime} onChange={handleChange} placeholder="e.g. During Sunrise" />
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Mantra</label>
              <Input name="howToWearMantra" value={formData.howToWearMantra} onChange={handleChange} placeholder="e.g. Om Suryaya Namaha" />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-4 mt-8">
        <Button variant="outline" type="button" onClick={() => router.push("/admin/products")} className="h-12 px-8 rounded-xl font-bold">Cancel</Button>
        <Button type="submit" disabled={loading} className="h-12 px-8 rounded-xl bg-primary text-primary-foreground font-black tracking-wide shadow-md hover:shadow-lg transition-all active:scale-95">
          {loading ? "Creating..." : "Create Product"}
        </Button>
      </div>
    </form>
  );
}
