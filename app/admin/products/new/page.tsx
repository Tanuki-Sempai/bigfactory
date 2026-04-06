'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/client';

type FormData = {
  name: string;
  slug: string;
  description: string;
  category: string;
  entity: 'corp' | 'records';
  price: number;
  stock_quantity: number;
  is_custom: boolean;
  is_active: boolean;
  is_digital: boolean;
  digital_file_url: string;
  images: string[];
};

export default function NewProductPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    name: '',
    slug: '',
    description: '',
    category: '',
    entity: 'corp',
    price: 0,
    stock_quantity: 0,
    is_custom: false,
    is_active: true,
    is_digital: false,
    digital_file_url: '',
    images: [],
  });

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;

    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData({ ...formData, [name]: checked });
    } else if (name === 'name') {
      setFormData({
        ...formData,
        name: value,
        slug: generateSlug(value),
      });
    } else if (name === 'price' || name === 'stock_quantity') {
      setFormData({ ...formData, [name]: parseFloat(value) || 0 });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
  
    setUploadingImage(true);
  
    const formDataUpload = new FormData();
    formDataUpload.append('file', file);
    formDataUpload.append('upload_preset', process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || 'bigfactory');
  
    try {
      console.log('☁️ Uploading to:', process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME);
      console.log('📋 Upload preset:', process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET);
      
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`,
        {
          method: 'POST',
          body: formDataUpload,
        }
      );
  
      const data = await response.json();
      console.log('📦 Response:', data);
  
      if (data.secure_url) {
        setFormData({
          ...formData,
          images: [...formData.images, data.secure_url],
        });
      } else {
        console.error('❌ Error data:', data);
        alert(`Erreur lors de l'upload: ${data.error?.message || 'Inconnue'}`);
      }
    } catch (error) {
      console.error('❌ Upload error:', error);
      alert('Erreur lors de l\'upload');
    } finally {
      setUploadingImage(false);
    }
  };

  const removeImage = (index: number) => {
    setFormData({
      ...formData,
      images: formData.images.filter((_, i) => i !== index),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const supabase = createClient();

    const { error } = await supabase.from('products').insert([
      {
        ...formData,
        images: formData.images,
        stock_quantity: formData.is_digital ? null : formData.stock_quantity,
        digital_file_url: formData.is_digital ? formData.digital_file_url || null : null,
      },
    ]);

    if (error) {
      console.error('Error creating product:', error);
      alert('Erreur lors de la création du produit');
      setLoading(false);
    } else {
      router.push('/admin/products');
    }
  };

  return (
    <main className="min-h-screen bg-black text-white pt-20">
      <div className="container mx-auto px-6 py-12 max-w-4xl">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-bold">➕ Nouveau Produit</h1>
          <Link
            href="/admin/products"
            className="text-white/60 hover:text-white transition-colors"
          >
            ← Retour
          </Link>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Basic Info */}
          <div className="bg-white/5 border border-white/10 rounded-lg p-6">
            <h2 className="text-xl font-bold mb-4">Informations de base</h2>
            
            <div className="space-y-4">
              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Nom du produit *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder:text-white/40 focus:outline-none focus:border-cyan-400"
                  placeholder="Casquette Big Factory..."
                />
              </div>

              {/* Slug */}
              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Slug (URL) *
                </label>
                <input
                  type="text"
                  name="slug"
                  value={formData.slug}
                  onChange={handleInputChange}
                  required
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder:text-white/40 focus:outline-none focus:border-cyan-400"
                  placeholder="casquette-big-factory"
                />
                <p className="text-xs text-white/40 mt-1">
                  Généré automatiquement depuis le nom
                </p>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Description *
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  required
                  rows={4}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder:text-white/40 focus:outline-none focus:border-cyan-400"
                  placeholder="Description détaillée du produit..."
                />
              </div>

              {/* Entity & Category */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-white/80 mb-2">
                    Entité *
                  </label>
                  <select
                    name="entity"
                    value={formData.entity}
                    onChange={handleInputChange}
                    className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-cyan-400"
                  >
                    <option value="corp">Corp</option>
                    <option value="records">Records</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-white/80 mb-2">
                    Catégorie *
                  </label>
                  <input
                    type="text"
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    required
                    className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder:text-white/40 focus:outline-none focus:border-cyan-400"
                    placeholder="casquettes, tableaux..."
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Pricing & Stock */}
          <div className="bg-white/5 border border-white/10 rounded-lg p-6">
            <h2 className="text-xl font-bold mb-4">Prix et Stock</h2>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Prix (€) *
                </label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  required
                  step="0.01"
                  min="0"
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              {!formData.is_digital && (
                <div>
                  <label className="block text-sm font-medium text-white/80 mb-2">
                    Stock
                  </label>
                  <input
                    type="number"
                    name="stock_quantity"
                    value={formData.stock_quantity}
                    onChange={handleInputChange}
                    min="0"
                    disabled={formData.is_custom}
                    className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-cyan-400 disabled:opacity-50"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Images */}
          <div className="bg-white/5 border border-white/10 rounded-lg p-6">
            <h2 className="text-xl font-bold mb-4">Images</h2>
            
            <div className="space-y-4">
              {/* Upload */}
              <div>
                <label className="block w-full cursor-pointer">
                  <div className="border-2 border-dashed border-white/20 rounded-lg p-8 text-center hover:border-cyan-400 transition-colors">
                    {uploadingImage ? (
                      <p className="text-white/60">Upload en cours...</p>
                    ) : (
                      <>
                        <svg className="w-12 h-12 mx-auto mb-4 text-white/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        <p className="text-white/80 mb-2">Cliquez pour ajouter une image</p>
                        <p className="text-sm text-white/40">PNG, JPG, WebP jusqu'à 10MB</p>
                      </>
                    )}
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={uploadingImage}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Images Grid */}
              {formData.images.length > 0 && (
                <div className="grid grid-cols-4 gap-4">
                  {formData.images.map((image, index) => (
                    <div key={index} className="relative group aspect-square">
                      <Image
                        src={image}
                        alt={`Image ${index + 1}`}
                        fill
                        className="object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white w-6 h-6 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        ×
                      </button>
                      {index === 0 && (
                        <div className="absolute bottom-2 left-2 bg-cyan-600 text-white text-xs px-2 py-1 rounded">
                          Principal
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Options */}
          <div className="bg-white/5 border border-white/10 rounded-lg p-6">
            <h2 className="text-xl font-bold mb-4">Options</h2>

            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  name="is_custom"
                  checked={formData.is_custom}
                  onChange={handleInputChange}
                  className="w-5 h-5 rounded border-white/20 bg-white/10 text-cyan-600 focus:ring-cyan-400"
                />
                <div>
                  <p className="font-medium">Produit sur mesure</p>
                  <p className="text-sm text-white/60">Stock illimité, nécessite une demande de devis</p>
                </div>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  name="is_active"
                  checked={formData.is_active}
                  onChange={handleInputChange}
                  className="w-5 h-5 rounded border-white/20 bg-white/10 text-cyan-600 focus:ring-cyan-400"
                />
                <div>
                  <p className="font-medium">Produit actif</p>
                  <p className="text-sm text-white/60">Visible sur le shop</p>
                </div>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  name="is_digital"
                  checked={formData.is_digital}
                  onChange={handleInputChange}
                  className="w-5 h-5 rounded border-white/20 bg-white/10 text-cyan-600 focus:ring-cyan-400"
                />
                <div>
                  <p className="font-medium">Produit digital</p>
                  <p className="text-sm text-white/60">Fichier téléchargeable (MP3, ZIP...) — pas de stock</p>
                </div>
              </label>

              {formData.is_digital && (
                <div className="ml-8 mt-2">
                  <label className="block text-sm font-medium text-white/80 mb-2">
                    URL du fichier (Cloudinary)
                  </label>
                  <input
                    type="text"
                    name="digital_file_url"
                    value={formData.digital_file_url}
                    onChange={handleInputChange}
                    className="w-full bg-white/10 border border-cyan-400/30 rounded-lg px-4 py-3 text-white placeholder:text-white/40 focus:outline-none focus:border-cyan-400"
                    placeholder="https://res.cloudinary.com/..."
                  />
                </div>
              )}
            </div>
          </div>

          {/* Submit */}
          <div className="flex gap-4">
            <Link
              href="/admin/products"
              className="flex-1 bg-white/10 hover:bg-white/20 text-white text-center px-6 py-4 rounded-lg font-medium transition-colors"
            >
              Annuler
            </Link>
            <button
              type="submit"
              disabled={loading || formData.images.length === 0}
              className="flex-1 bg-cyan-600 hover:bg-cyan-700 disabled:bg-cyan-600/50 text-white px-6 py-4 rounded-lg font-medium transition-colors"
            >
              {loading ? 'Création...' : 'Créer le produit'}
            </button>
          </div>

        </form>

      </div>
    </main>
  );
}