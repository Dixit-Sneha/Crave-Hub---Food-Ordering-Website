import test from "node:test";
import assert from "node:assert/strict";
import { createReviewSchema, updateProfileSchema } from "../src/lib/validation";

test("updateProfileSchema accepts valid profile updates and optional empty phone/address", () => {
  const parsed = updateProfileSchema.parse({
    name: "  Sneha Dixit ",
    phone: "",
    defaultAddress: "Jaipur, Rajasthan",
  });
  assert.equal(parsed.name, "Sneha Dixit");
  assert.equal(parsed.defaultAddress, "Jaipur, Rajasthan");
});

test("updateProfileSchema rejects blank name", () => {
  assert.throws(() =>
    updateProfileSchema.parse({
      name: "   ",
      phone: "1234567890",
    })
  );
});

test("createReviewSchema enforces 1-5 integer ratings and comment bounds", () => {
  const ok = createReviewSchema.parse({
    restaurantId: "rest_1",
    rating: 5,
    comment: "Great pizza and quick delivery.",
  });
  assert.equal(ok.rating, 5);

  assert.throws(() =>
    createReviewSchema.parse({
      restaurantId: "rest_1",
      rating: 6,
      comment: "Too high rating",
    })
  );
  assert.throws(() =>
    createReviewSchema.parse({
      restaurantId: "rest_1",
      rating: 4,
      comment: "ok",
    })
  );
});
