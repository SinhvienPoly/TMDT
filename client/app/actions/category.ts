import {
  CategoryMetadataDto,
  CreateCategoryDto,
  UpdateCategoryDto,
} from "@/generated/schemas";

export const getCategories = async () => {
  try {
    const response = await fetch(`${process.env.API_URL}/api/category?s=`, {
      method: "GET",
      // credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
    });
    const categories = await response.json();

    return categories.data || [];
  } catch (error) {
    return error;
  } finally {
    return [];
  }
};

export const getCategoryById = async (id: string) => {
  try {
    const response = await fetch(`${process.env.API_URL}/api/category/${id}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });
    const category = await response.json();
    return category;
  } catch (error) {
    return error;
  }
};

export const createCategory = async (data: CreateCategoryDto) => {
  try {
    const response = await fetch(`${process.env.API_URL}/api/category`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
    const category = await response.json();
    return category;
  } catch (error) {
    return error;
  }
};

export const updateCategory = async (id: string, data: UpdateCategoryDto) => {
  try {
    const response = await fetch(`${process.env.API_URL}/api/category/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
    const category = await response.json();
    return category;
  } catch (error) {
    return error;
  }
};

export const updateCategoryMetadata = async (
  id: string,
  metadata: CategoryMetadataDto,
) => {
  try {
    const response = await fetch(
      `${process.env.API_URL}/api/category/${id}/metadata`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(metadata),
      },
    );
    const category = await response.json();

    return category;
  } catch (error) {
    return error;
  }
};

export const importExcelForCategory = async (file: File) => {
  try {
    const formData = new FormData();
    formData.append("file", file);
    const response = await fetch(`${process.env.API_URL}/api/category/import`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: formData,
    });

    const category = await response.json();
    return category;
  } catch (error) {
    return error;
  }
};
