// Custom hook for handling form submissions
import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { LearningRequestFormData } from '@/types';
import { requestsService } from '@/services';
import toast from 'react-hot-toast';

export function useFormSubmission() {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submitMutation = useMutation({
    mutationFn: (formData: LearningRequestFormData) => requestsService.submitRequest(formData),
    onSuccess: (response) => {
      if (response.success) {
        toast.success('Request submitted successfully! We\'ll get back to you within 24 hours.');
      } else {
        toast.error(response.error?.message || 'Failed to submit request');
      }
    },
    onError: () => {
      toast.error('Something went wrong. Please try again.');
    },
    onSettled: () => {
      setIsSubmitting(false);
    },
  });

  const submitForm = async (formData: LearningRequestFormData) => {
    setIsSubmitting(true);
    submitMutation.mutate(formData);
  };

  return {
    submitForm,
    isSubmitting: isSubmitting || submitMutation.isPending,
    isSuccess: submitMutation.isSuccess,
    error: submitMutation.error,
  };
}