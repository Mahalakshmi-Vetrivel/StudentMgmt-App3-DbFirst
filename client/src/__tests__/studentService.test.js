// Tests for the studentService module. The Axios instance is replaced by a JEST MOCK,
// so no real HTTP request is sent - we decide what the "server" answers.
import axiosClient from '../api/axiosClient';
import * as studentService from '../api/studentService';
import { httpError } from './testUtils';

// jest.mock replaces the real module with this fake object for the whole file.
jest.mock('../api/axiosClient', () => ({
  __esModule: true,
  default: { get: jest.fn(), post: jest.fn(), put: jest.fn(), delete: jest.fn() }
}));

describe('studentService', () => {
  afterEach(() => jest.clearAllMocks()); // forget calls between tests

  test('getStudents returns the list on success (200)', async () => {
    // Arrange
    const fakeStudents = [{ id: 1, name: 'Alice' }, { id: 2, name: 'Bob' }];
    axiosClient.get.mockResolvedValue({ status: 200, data: fakeStudents });

    // Act
    const result = await studentService.getStudents();

    // Assert
    expect(axiosClient.get).toHaveBeenCalledWith('/students');
    expect(result).toEqual(fakeStudents);
  });

  test('createStudent rejects with the server error on failure (400)', async () => {
    axiosClient.post.mockRejectedValue(httpError(400, { status: 400, message: 'One or more validation errors occurred.' }));

    await expect(studentService.createStudent({ name: '' }))
      .rejects.toMatchObject({ response: { status: 400 } });
  });

  test('createStudent POSTs the body and returns the created student (201)', async () => {
    const body = { name: 'Carol', dob: '2006-05-09', email: 'carol@test.com' };
    axiosClient.post.mockResolvedValue({ status: 201, data: { id: 3, ...body } });

    const created = await studentService.createStudent(body);

    expect(axiosClient.post).toHaveBeenCalledWith('/students', body);
    expect(created.id).toBe(3);
  });

  test('updateStudent and deleteStudent call PUT / DELETE with the id', async () => {
    axiosClient.put.mockResolvedValue({ status: 204 });
    axiosClient.delete.mockResolvedValue({ status: 204 });

    await studentService.updateStudent(7, { name: 'A' });
    await studentService.deleteStudent(7);

    expect(axiosClient.put).toHaveBeenCalledWith('/students/7', { name: 'A' });
    expect(axiosClient.delete).toHaveBeenCalledWith('/students/7');
  });
});
