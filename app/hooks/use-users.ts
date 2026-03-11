import React from "react";
import {
  loadUsers,
  addUser,
  updateUser,
  deleteUser,
  type UserProfile,
} from "~/data/users";

export function useUsers() {
  const [users, setUsers] = React.useState<UserProfile[]>([]);

  React.useEffect(() => {
    setUsers(loadUsers());
  }, []);

  const refresh = () => setUsers(loadUsers());

  const createUser = (user: Omit<UserProfile, "id">) => {
    const created = addUser(user);
    refresh();
    return created;
  };

  const editUser = (id: string, patch: Partial<Omit<UserProfile, "id">>) => {
    updateUser(id, patch);
    refresh();
  };

  const removeUser = (id: string) => {
    deleteUser(id);
    refresh();
  };

  return { users, createUser, editUser, removeUser };
}
