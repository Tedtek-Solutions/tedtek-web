"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import { useStore } from "zustand";

import {
  createDeleteWebsiteStore,
} from "../store/delete-website.store";

export function useDeleteWebsite(
  websiteId: string,
) {
  const [store] = useState(() =>
    createDeleteWebsiteStore(websiteId),
  );

  const state = useStore(store);

  const mountedRef = useRef(false);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  async function confirmDelete(): Promise<void> {
    const deleted =
      await state.confirmDelete();

    if (deleted && mountedRef.current) {
      window.location.replace("/dashboard");
    }
  }

  return {
    isOpen: state.isOpen,

    isDeleting:
      state.status === "deleting",

    isDeleted:
      state.status === "deleted",

    isBusy:
      state.status === "deleting" ||
      state.status === "deleted",

    error: state.error,

    setOpen: state.setOpen,

    confirmDelete,
  };
}