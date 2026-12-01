import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { fallbackAdverts } from '../data/fallbackAdverts';

const PAGE_SIZE = 8;
const API_BASE_URL =
  process.env.REACT_APP_API_URL || 'http://localhost:4000/api';

const getFallbackPage = (page = 1) => {
  const pageNumber = Number.isFinite(page) ? page : Number(page) || 1;
  const start = (pageNumber - 1) * PAGE_SIZE;
  return fallbackAdverts.slice(start, start + PAGE_SIZE);
};

export const carsApi = createApi({
  reducerPath: 'carsApi',
  baseQuery: fetchBaseQuery({
    baseUrl: API_BASE_URL,
  }),
  tagTypes: ['Advert'],
  endpoints: builder => ({
    getCarsByPage: builder.query({
      async queryFn(page = 1, _api, _extraOptions, fetchWithBQ) {
        const result = await fetchWithBQ(
          `cars?page=${page}&limit=${PAGE_SIZE}`
        );

        if (result.error || !result.data || !Array.isArray(result.data.items)) {
          return { data: getFallbackPage(page) };
        }

        return { data: result.data.items };
      },
    }),
    getAdverts: builder.query({
      async queryFn(_arg, _api, _extraOptions, fetchWithBQ) {
        const result = await fetchWithBQ('cars?page=1&limit=200');

        if (result.error || !result.data || !Array.isArray(result.data.items)) {
          return { data: fallbackAdverts };
        }

        return { data: result.data.items };
      },
      providesTags: ['Advert'],
    }),
    getCategories: builder.query({
      query: () => 'categories',
    }),
    getOptions: builder.query({
      query: () => 'options',
    }),
  }),
});

export const {
  useGetCarsByPageQuery,
  useGetAdvertsQuery,
  useGetCategoriesQuery,
  useGetOptionsQuery,
} = carsApi;
