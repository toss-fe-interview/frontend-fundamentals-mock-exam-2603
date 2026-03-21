import Axios from 'axios';
const axios = Axios.create();

export class CustomError extends Error {
  constructor({ message }: { message?: string }) {
    super(message);
    this.name = 'CustomError';
  }
}

export const http = {
  get: function get<Response = unknown>(url: string) {
    return axios.get<Response>(url).then(res => res.data);
  },
  post: function post<Request = unknown, Response = unknown>(url: string, data?: Request) {
    return axios.post<Response>(url, { data }).then(res => res.data);
  },
  delete: function del<Response = unknown>(url: string) {
    return axios.delete<Response>(url).then(res => res.data);
  },
};
