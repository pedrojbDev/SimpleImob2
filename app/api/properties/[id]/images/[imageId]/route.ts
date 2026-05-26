import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { handleRoute } from "@/lib/api/handler";
import { fail, ok } from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/get-auth-user";
import { removePropertyImageFile } from "@/lib/services/image-upload";

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string; imageId: string }> }
) {
  return handleRoute(async () => {
    const { id, imageId } = await context.params;
    const { auth, response } = await requireAuth(request);
    if (!auth) return response;

    const image = await prisma.propertyImage.findFirst({
      where: {
        id: imageId,
        propertyId: id,
        property: { ownerUserId: auth.user.id }
      }
    });

    if (!image) return fail(404, "IMAGE_NOT_FOUND", "Imagem nao encontrada");

    await prisma.propertyImage.delete({ where: { id: image.id } });
    await removePropertyImageFile(image.imageUrl);

    const property = await prisma.property.findUnique({ where: { id } });
    if (property?.featuredImageUrl === image.imageUrl) {
      const first = await prisma.propertyImage.findFirst({
        where: { propertyId: id },
        orderBy: { displayOrder: "asc" }
      });
      await prisma.property.update({
        where: { id },
        data: { featuredImageUrl: first?.imageUrl ?? null }
      });
    }

    return ok({ success: true });
  });
}
