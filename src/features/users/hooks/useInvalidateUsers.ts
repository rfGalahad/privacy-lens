import { useQueryClient } from "@tanstack/react-query";
import { usersQuery, availableSubscribersQuery } from "../api/queries";


export const useInvalidateUsers = () => {
  const qc = useQueryClient();
  return () =>
    Promise.all([
      qc.invalidateQueries({ queryKey: usersQuery.queryKey }),
      qc.invalidateQueries({ queryKey: availableSubscribersQuery.queryKey }),
    ]);
};