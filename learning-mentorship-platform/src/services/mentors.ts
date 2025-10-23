// Service functions for mentor-related operations
import { MentorProfile, APIResponse } from '@/types';
import { apiService } from './api';

export interface MentorFilters {
  expertise?: string[];
  availability?: boolean;
  rating?: number;
}

export const mentorsService = {
  async getMentors(
    filters?: MentorFilters
  ): Promise<APIResponse<MentorProfile[]>> {
    const queryParams = new URLSearchParams();
    
    if (filters?.expertise?.length) {
      queryParams.append('expertise', filters.expertise.join(','));
    }
    if (filters?.availability !== undefined) {
      queryParams.append('availability', filters.availability.toString());
    }
    if (filters?.rating) {
      queryParams.append('rating', filters.rating.toString());
    }

    const endpoint = `/mentors${queryParams.toString() ? `?${queryParams}` : ''}`;
    return apiService.get<MentorProfile[]>(endpoint);
  },

  async getMentorById(id: string): Promise<APIResponse<MentorProfile>> {
    return apiService.get<MentorProfile>(`/mentors/${id}`);
  },

  async bookDemo(mentorId: string, studentEmail: string): Promise<APIResponse<{ bookingUrl: string }>> {
    return apiService.post<{ bookingUrl: string }>(`/mentors/${mentorId}/book`, {
      studentEmail,
    });
  },
};