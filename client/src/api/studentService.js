import axiosClient from './axiosClient';

// The ONLY place that knows the student API URLs. Components call these functions.

// GET /api/students -> array of students
export async function getStudents() {
  const response = await axiosClient.get('/students');
  return response.data;
}

// POST /api/students -> the created student (201)
export async function createStudent(student) {
  const response = await axiosClient.post('/students', student);
  return response.data;
}

// PUT /api/students/{id} -> 204 No Content
export async function updateStudent(id, student) {
  await axiosClient.put(`/students/${id}`, student);
}

// DELETE /api/students/{id} -> 204 No Content
export async function deleteStudent(id) {
  await axiosClient.delete(`/students/${id}`);
}
