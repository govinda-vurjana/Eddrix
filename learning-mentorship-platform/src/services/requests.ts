// Service functions for handling learning requests
import { LearningRequestFormData, APIResponse } from '@/types';
import { apiService } from './api';

export interface SubmitRequestResponse {
  id: string;
  message: string;
  estimatedResponseTime: string;
}

export const requestsService = {
  async submitRequest(
    formData: LearningRequestFormData
  ): Promise<APIResponse<SubmitRequestResponse>> {
    return apiService.post<SubmitRequestResponse>('/requests', formData);
  },

  async uploadAttachment(file: File): Promise<APIResponse<{ url: string }>> {
    const formData = new FormData();
    formData.append('file', file);

    return apiService.request<{ url: string }>('/requests/upload', {
      method: 'POST',
      body: formData,
      headers: {}, // Let browser set Content-Type for FormData
    });
  },
};