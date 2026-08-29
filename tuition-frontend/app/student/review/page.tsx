'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { useFetch } from '@/hooks/useFetch';
import { useAuthStore } from '@/store/authStore';
import { User } from '@/types/user';
import axiosInstance from '@/lib/axiosInstance';
import { getWeekLabel } from '@/lib/dateUtils';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Star, Loader2 } from 'lucide-react';

export default function ReviewPage() {
  const { user } = useAuthStore();
  const { data: teachers, loading: teachersLoading } = useFetch<User[]>('/users?role=TEACHER');
  const [selectedTeacher, setSelectedTeacher] = useState('');
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!selectedTeacher || !rating) {
      toast.error('Select a teacher and give a rating');
      return;
    }
    setSubmitting(true);
    try {
      await axiosInstance.post('/reviews/submit', {
        teacherId: selectedTeacher,
        rating,
        comment,
        period: getWeekLabel(),
      });
      toast.success('Review submitted! Thank you.');
      setRating(0);
      setComment('');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } }).response?.data?.message || 'Failed to submit review';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const selectedTeacherData = (teachers || []).find(t => t.id === selectedTeacher);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Rate Your Teacher</h1>
        <p className="text-muted-foreground mt-1">Weekly / module-end teacher rating (1–5 stars)</p>
      </div>

      <Card className="max-w-lg">
        <CardHeader>
          <CardTitle>Submit a Review</CardTitle>
          <CardDescription>Your feedback helps improve teaching quality</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Teacher select */}
          <div className="space-y-1.5">
            <Label>Select Teacher</Label>
            {teachersLoading ? <Skeleton className="h-10" /> : (
              <Select value={selectedTeacher} onValueChange={(v) => v && setSelectedTeacher(v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose your teacher..." />
                </SelectTrigger>
                <SelectContent>
                  {(teachers || []).map(t => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.name} — {t.designation}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          {/* Star Rating */}
          <div className="space-y-2">
            <Label>Rating</Label>
            <div className="flex gap-2">
              {[1,2,3,4,5].map((star) => (
                <button
                  key={star}
                  onMouseEnter={() => setHovered(star)}
                  onMouseLeave={() => setHovered(0)}
                  onClick={() => setRating(star)}
                  className="transition-transform hover:scale-110 active:scale-95"
                >
                  <Star
                    className={`w-10 h-10 transition-colors ${
                      star <= (hovered || rating)
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-muted-foreground'
                    }`}
                  />
                </button>
              ))}
            </div>
            {rating > 0 && (
              <p className="text-sm text-muted-foreground">
                {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][rating]}
              </p>
            )}
          </div>

          {/* Comment */}
          <div className="space-y-1.5">
            <Label>Comment <span className="text-muted-foreground font-normal">(optional)</span></Label>
            <Textarea
              placeholder="Share your experience with the teacher..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
            />
          </div>

          {/* Week label */}
          <p className="text-xs text-muted-foreground">
            📅 Review period: <strong>{getWeekLabel()}</strong> (current week)
          </p>

          <Button
            onClick={handleSubmit}
            disabled={submitting || !selectedTeacher || !rating}
            className="w-full"
          >
            {submitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Star className="w-4 h-4 mr-2" />}
            Submit Review
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
