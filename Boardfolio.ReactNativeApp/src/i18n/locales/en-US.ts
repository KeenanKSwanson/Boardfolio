export const enUS = {
  common: {
    appName: "Boardfolio",
    tryAgain: "Try again",
    saving: "Saving…",
    cancel: "Cancel"
  },

  builds: {
    list: {
      title: "Your builds",
      subtitle: "Track every version of your keyboard.",
      newBuildAction: "+ New build",
      loading: "Loading your builds…",
      emptyTitle: "Your collection starts here",
      emptyMessage:
        "Create a build to track its parts, modifications, costs, and media.",
      loadError: "Couldn’t load your builds",
      loadErrorMessage: "Unable to load builds.",
    },

    form: {
      nameLabel: "Build name",
      namePlaceholder: "My daily keyboard",
      modelLabel: "Keyboard model",
      modelPlaceholder: "Keychron Q1",
      notesLabel: "Notes",
      notesPlaceholder:
        "Switches, keycaps, modifications...",
    },

    newBuild: {
      title: "New build",
      create: "Create build",
      saveError: "Unable to save this build.",
    },

    editBuild: {
      title: "Edit build",
      action: "Edit build",
      save: "Save changes",
      saveError: "Unable to update this build.",
    },

    deleteBuild: {
      action: "Delete build",
      title: "Delete build?",
      message:
        "“%{name}” will be removed from your builds. This action cannot be undone.",
      confirm: "Delete build",
      deleting: "Deleting…",
      error: "Unable to delete this build.",
    },

    status: {
      localOnly: "On this device",
      pending: "Waiting to sync",
      synced: "Synced",
      failed: "Sync failed",
    },

    validation: {
      nameRequired: "A build name is required.",
      nameTooLong:
        "The build name cannot exceed 100 characters.",
      modelRequired: "A keyboard model is required.",
      modelTooLong:
        "The keyboard model cannot exceed 150 characters.",
      notesTooLong: "Notes cannot exceed 2,000 characters.",
    },

    detail: {
      title: "Build details",
      loading: "Loading build…",
      loadErrorTitle: "Couldn’t load this build",
      loadErrorMessage:
        "Something went wrong while loading this build.",
      notFoundTitle: "Build not found",
      notFoundMessage:
        "This build may have been deleted or moved.",
      modelLabel: "Keyboard model",
      notesLabel: "Notes",
      noNotes: "No notes have been added yet.",
    },
  },

  notFound: {
    headerTitle: "Not found",
    title: "This page doesn’t exist",
    message: "The link may be outdated or incorrect.",
    returnHome: "Return to builds",
  },

} as const;
