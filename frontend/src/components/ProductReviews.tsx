"use client";

import { useState, useEffect } from "react";
import { useAuth, useClerk } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import StarRating from "@/components/StarRating";
import { toast } from "sonner";

interface Review {
  id: string;
  rating: number;
  title: string | null;
  content: string | null;
  isVerifiedPurchase: boolean;
  createdAt: string;
  user: {
    firstName: string | null;
    lastName: string | null;
    imageUrl: string | null;
  } | null;
}

export default function ProductReviews({ productId }: { productId: string }) {
  const { isSignedIn } = useAuth();
  const { openSignIn } = useClerk();

  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const fetchReviews = async () => {
    try {
      const res = await fetch(`/api/reviews?productId=${productId}`);
      if (res.ok) {
        const data = await res.json();
        setReviews(data.reviews);
      }
    } catch (error) {
      console.error("Failed to fetch reviews", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [productId]);

  const handleWriteReviewClick = () => {
    if (!isSignedIn) {
      openSignIn();
      return;
    }
    setShowForm(!showForm);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSignedIn) {
      openSignIn();
      return;
    }
    if (rating === 0) {
      toast.error("Please select a star rating");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, rating, title, content }),
      });

      if (!res.ok) {
        const data = await res.json();
        toast.error(data.error || "Failed to submit review");
        return;
      }

      toast.success("Review submitted successfully");
      setShowForm(false);
      setRating(0);
      setTitle("");
      setContent("");
      fetchReviews(); // refresh
    } catch (error) {
      toast.error("An error occurred while submitting review");
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(new Date(dateString));
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between px-2">
        <div>
           <h2 className="font-serif text-3xl font-bold">Customer Reviews</h2>
           <p className="text-muted-foreground mt-1">Read what others are saying</p>
        </div>
        <Button onClick={handleWriteReviewClick} variant={showForm ? "outline" : "default"} className="rounded-xl">
          {showForm ? "Cancel" : "Write a Review"}
        </Button>
      </div>

      {showForm && (
        <Card className="bg-card border-primary/20 shadow-lg rounded-2xl overflow-hidden animate-in fade-in slide-in-from-top-4">
          <CardContent className="p-8">
            <h3 className="text-2xl font-bold font-serif mb-6 text-primary">Write Your Review</h3>
            <form onSubmit={handleSubmitReview} className="space-y-6">
              <div className="space-y-3">
                <label className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Overall Rating</label>
                <div className="flex gap-2 text-4xl cursor-pointer text-yellow-500">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span key={star} onClick={() => setRating(star)} className="transition-transform hover:scale-110 active:scale-95">
                      {star <= rating ? "★" : "☆"}
                    </span>
                  ))}
                </div>
              </div>
              
              <div className="space-y-3">
                <label className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Review Title</label>
                <Input
                  className="rounded-xl border-primary/20 focus-visible:ring-primary/30 h-12"
                  placeholder="Summarize your thoughts"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  disabled={submitting}
                />
              </div>

              <div className="space-y-3">
                <label className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Review Content</label>
                <Textarea
                  className="rounded-xl border-primary/20 focus-visible:ring-primary/30 min-h-[120px]"
                  placeholder="What did you like or dislike? What should other shoppers know?"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={4}
                  disabled={submitting}
                />
              </div>

              <Button type="submit" disabled={submitting} className="w-full sm:w-auto h-12 px-8 rounded-xl bg-primary text-primary-foreground font-black tracking-wide shadow-md hover:shadow-lg transition-all active:scale-95">
                {submitting ? "Submitting..." : "Submit Review"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {loading ? (
        <div className="text-center py-12">
           <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary mx-auto"></div>
        </div>
      ) : reviews.length === 0 && !showForm ? (
        <div className="text-center py-16 bg-muted/20 rounded-3xl border-2 border-dashed border-primary/10">
          <div className="size-16 bg-primary/5 rounded-full flex items-center justify-center text-primary mx-auto mb-4">
             <span className="material-symbols-outlined text-3xl">reviews</span>
          </div>
          <p className="text-muted-foreground mb-6 max-w-sm mx-auto">No reviews yet for this product. Share your experience to help others.</p>
          <Button variant="outline" onClick={handleWriteReviewClick} className="rounded-xl border-primary/30 font-bold">
            Be the first to review
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {reviews.map((review) => (
            <Card key={review.id} className="bg-card border-primary/10 shadow-sm hover:shadow-md transition-shadow rounded-2xl">
              <CardContent className="p-6">
                <div className="flex gap-4">
                  <Avatar className="h-12 w-12 border-2 border-primary/10 flex-shrink-0 shadow-sm">
                    <AvatarImage src={review.user?.imageUrl || undefined} />
                    <AvatarFallback className="bg-primary/5 text-primary font-bold">
                      {review.user?.firstName?.charAt(0) || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-bold text-base text-foreground">
                          {review.user?.firstName || review.user?.lastName
                            ? `${review.user.firstName || ""} ${review.user.lastName || ""}`.trim()
                            : "Verified Customer"}
                        </p>
                        <p className="text-xs font-semibold text-muted-foreground/70 uppercase tracking-wider mt-0.5">{formatDate(review.createdAt)}</p>
                      </div>
                      <StarRating rating={review.rating} size="sm" />
                    </div>
                    {review.isVerifiedPurchase && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-spiritual-blue uppercase tracking-wider bg-spiritual-blue/10 px-2 py-1 rounded-full border border-spiritual-blue/20 w-fit">
                         <span className="material-symbols-outlined text-[12px]">verified</span> Verified Purchase
                      </span>
                    )}
                    {review.title && <h4 className="font-bold text-lg leading-tight mt-1">{review.title}</h4>}
                    {review.content && <p className="text-muted-foreground text-sm leading-relaxed">{review.content}</p>}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
