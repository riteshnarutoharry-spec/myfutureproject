"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@app/components/ui/button";
import { Assets } from "@app/components/assets";
import { number, z, ZodBoolean } from "zod";
import { AnimatePresence, motion } from "motion/react";
import { addToCartButtonAnimation } from "@app/animation/animation";
import Toaster, { dismissAllToasts } from "../Toaster";
import {
  useAddProductToCartMutation,
  useChangeOrderQuantityMutation,
  useDeleteProductFromCartMutation,
  useUpdateProductQuantityToCartMutation,
} from "@app/lib/services/api/order";
import { useAppDispatch, useAppSelector } from "@app/lib/rtk/hooks";
import { Loader } from "lucide-react";
import "./style.css";
import { HoverPopover } from "@app/components/ui/popover";

const AddToCartSchema = z.object({
  multiple: z.number().optional(),
  isDeleteVisible: z.boolean().optional(),
  quantity: z.number().optional(),
  isFirstRow: z.boolean().optional(),
  productData: z.any().optional(),
  distributorId: z.number().optional(),
  customerId: z.number().optional(),
  cartId: z.number().optional(),
  poFileId: z.number().optional(),
  cartDataApi: z.any(),
  instanceActive: z.boolean().optional(),
  handleChangeQuantity: z.any().optional(),
  instanceDetails: z.any().optional(),
  productDetails: z.any().optional(),
  internalOperation: z.boolean().optional(),
  handleAction: z
    .function()
    .args(
      z.object({
        action: z.any(),
        qty: z.any().optional(),
        item: z.any(),
      })
    )
    .returns(z.void())
    .optional(),
  showInfoButton: z.boolean().optional(),
  modifyReason: z.string().nullable().optional(),
  onQuantityChange: z.function().args(z.number()).returns(z.void()).optional(),
});
type AddToCartProps = z.infer<typeof AddToCartSchema>;

export const AddToCart = ({
  multiple = 1,
  isDeleteVisible = true,
  quantity = 0,
  isFirstRow,
  productData,
  distributorId,
  customerId,
  cartId,
  poFileId,
  cartDataApi,
  instanceActive = true,
  handleChangeQuantity,
  instanceDetails,
  productDetails,
  internalOperation = true,
  handleAction,
  showInfoButton = false,
  modifyReason,
  onQuantityChange,
}: AddToCartProps) => {
  const [qty, setQty] = useState(quantity);
  const [added, setAdded] = useState(quantity > 0);
  const [addProductToCartApi, addProductToCartRes] = useAddProductToCartMutation();
  const [updateProductQuantityToCartApi, updateProductQuantityToCartRes] =
    useUpdateProductQuantityToCartMutation();
  const [deleteProductFromCartApi, deleteProductFromCartRes] = useDeleteProductFromCartMutation();
  const authState = useAppSelector((s) => s.auth);
  const [changeOrderQuantity, changeOrderQuantityResponse] = useChangeOrderQuantityMutation();

  const [cartIdstate, setCartIdstate] = useState(cartId);
  const dispatch = useAppDispatch();
  const isAnyLoading =
    addProductToCartRes.isLoading ||
    updateProductQuantityToCartRes.isLoading ||
    deleteProductFromCartRes.isLoading ||
    changeOrderQuantityResponse.isLoading;

  useEffect(() => {
    if (!addProductToCartRes) return;

    if (addProductToCartRes.isSuccess) {
      const id = Number(addProductToCartRes?.data?.data?.[0]?.id);
      if (id) {
        setCartIdstate(id);
        setQty(multiple);
        setAdded(true);
        // Update cart count only once
        dismissAllToasts?.();
        Toaster({
          type: "success",
          title: "",
          description: "Product Added to Cart!",
          duration: 3000,
        });
        cartDataApi?.refetch();
      } else {
        Toaster({
          type: "danger",
          title: "",
          description: addProductToCartRes?.data?.message,
          duration: 3000,
        });
      }
    }

    if (addProductToCartRes.isError) {
      const msg = (addProductToCartRes.error as any)?.data?.message;
      dismissAllToasts?.();
      Toaster({
        type: "danger",
        title: "",
        description: msg || "something went wrong",
        duration: 3000,
      });
    }
  }, [addProductToCartRes]);

  useEffect(() => {
    setCartIdstate(cartId);
  }, [cartId]);

  useEffect(() => {
    if (updateProductQuantityToCartRes.isSuccess) {
      dismissAllToasts?.();
      Toaster({
        type: "success",
        title: "",
        description: "Product Quantity Updated in Cart!",
        duration: 10000,
      });
      const newQty = updateProductQuantityToCartRes.data.data.qty;
      setQty(newQty);
      // Call the callback to update local state in parent
      onQuantityChange?.(newQty);
      cartDataApi?.refetch();
    } else if (updateProductQuantityToCartRes.isError) {
      // const msg = (updateProductQuantityToCartRes.error as any).data.message;
      dismissAllToasts?.();
      Toaster({
        type: "danger",
        title: "",
        description: "msg",
        duration: 10000,
      });
    }
  }, [updateProductQuantityToCartRes]);
  useEffect(() => {
    if (deleteProductFromCartRes.isSuccess) {
      dismissAllToasts?.();
      Toaster({
        type: "success",
        title: "",
        description: "Product Removed from Cart!",
        duration: 10000,
      });
      setQty(0);
      setAdded(false);
      // dispatch(setCartProductCount(cartProductCount - 1));
      cartDataApi?.refetch();
    } else if (deleteProductFromCartRes.isError) {
      const msg = (deleteProductFromCartRes.error as any).data.message;
      dismissAllToasts?.();
      Toaster({
        type: "danger",
        title: "",
        description: msg ? msg : "something went wrong",
        duration: 10000,
      });
    }
  }, [deleteProductFromCartRes]);

  // Always sync quantity when prop changes (regardless of instanceDetails)
  useEffect(() => {
    setQty(quantity);
  }, [quantity]);

  // Sync added state when quantity changes
  useEffect(() => {
    setAdded(quantity > 0);
  }, [quantity]);

  const handleAdd = () => {
    if (internalOperation) {
      const newQty = qty + multiple;
      if (instanceActive && instanceDetails) {
        // Handle staging orders with instance map
        let instanceToUse = instanceDetails;
        if (typeof instanceDetails === 'object' && !Array.isArray(instanceDetails) && instanceDetails !== null) {
          // This is a staging order with instance map
          const orderId = productData.orderId;
          instanceToUse = instanceDetails[orderId];
        }
        
        if (instanceToUse) {
          changeOrderQuantity({
            productId: Number(productData?.productId ?? productData.id),
            qty: Number(newQty),
            productCode: productData.skuCode,
            orderId: Number(productData.orderId),
            orderLineId: Number(productData.orderLineId),
            divisionId: Number(productData.divisionId),
            cfaId: Number(productData.cfaId),
            isNew: true,
            isDeleted: false,
          });
        }
      }
      else {
      addProductToCartApi({
        cartProducts: [
          {
            // "id": 1,
            principalId: 1,
            cfaId: productData.productDetails.cfaId,
            divisionId: productData?.productDetails?.divisionId,
            distributorId: distributorId || 0,
            productId: productData.productDetails.productId,
            // "status": 1,
            qty: multiple,
            customerId: customerId || authState.currentId || 0,
            createdBy: authState?.userId,
            modifiedBy: authState?.userId,
          },
        ],
        ...(poFileId && { poFileId: Number(poFileId) })      
      });
      }
    } else {
      handleAction?.({
        action: "add",
        qty: multiple,
        item: productData,
      });
    }
  };

  const handleIncrement = () => {
    if (internalOperation) {
      const newQty = qty + multiple;
      console.log("stage1",qty,multiple)
      if (instanceActive && instanceDetails) {
        // Handle staging orders with instance map
        let instanceToUse = instanceDetails;
        if (typeof instanceDetails === 'object' && !Array.isArray(instanceDetails) && instanceDetails !== null) {
          // This is a staging order with instance map
          const orderId = productData?.orderId ;
          instanceToUse = instanceDetails[orderId];
        }        
        if (instanceToUse) {
          changeOrderQuantity({
            productId:Number(productData?.productId ?? productData.id),
            qty: Number(newQty),
            productCode: productData.skuCode,
            orderId: Number(productData.orderId),
            orderLineId: Number(productData.orderLineId),
            divisionId: Number(productData.divisionId),
            cfaId: Number(productData.cfaId),
            isNew: false,
            isDeleted: false,
          });
        }
      } else {
        updateProductQuantityToCartApi({
          id: Number(cartIdstate) || 0,
          qty: newQty,
          productId: productData.productDetails.productId,
        });
      }
    } else {
      handleAction?.({
        action: "increment",
        qty: qty + multiple,
        item: productData,
      });
    }
  };

  const deleteProduct = () => {
    if (internalOperation) {
      if (handleChangeQuantity && instanceDetails) {
        // Handle staging orders with instance map
        let instanceToUse = instanceDetails;
        if (typeof instanceDetails === 'object' && !Array.isArray(instanceDetails) && instanceDetails !== null) {
          // This is a staging order with instance map
          const orderId = productData.orderId;
          instanceToUse = instanceDetails[orderId];
        }
        
        if (instanceToUse) {
          changeOrderQuantity({
            productId: Number(productData?.productId ?? productData.id),
            // qty: 0,
            productCode: productData.skuCode,
            orderId: Number(productData.orderId),
            orderLineId: Number(productData.orderLineId),
            divisionId: Number(productData.divisionId),
            cfaId: Number(productData.cfaId),
            isNew: false,
            isDeleted: true,
          });
        }
      } else {
        deleteProductFromCartApi({
          cartIds: [Number(cartIdstate) || 0],
          isAll: false,
        });
      }
    } else {
      handleAction?.({
        action: "delete",
        qty: 0,
        item: productData,
      });
    }
  };

  const handleDecrement = () => {
    if (internalOperation) {
      const newQty = qty - multiple;
      if (newQty <= 0) {
        deleteProduct();
      } else {
        if (handleChangeQuantity && instanceDetails) {
          // Handle staging orders with instance map
          let instanceToUse = instanceDetails;
          if (typeof instanceDetails === 'object' && !Array.isArray(instanceDetails) && instanceDetails !== null) {
            // This is a staging order with instance map
            const orderId = productData.orderId;
            instanceToUse = instanceDetails[orderId];
          }
          
          if (instanceToUse) {
            changeOrderQuantity({
              productId: Number(productData?.productId ?? productData.id),
              qty: Number(newQty),
              productCode: productData.skuCode,
              orderId: Number(productData.orderId),
              orderLineId: Number(productData.orderLineId),
              divisionId: Number(productData.divisionId),
              cfaId: Number(productData.cfaId),
              isNew: false,
              isDeleted: false,
            });
          }
        } else {
          updateProductQuantityToCartApi({
            id: Number(cartIdstate) || 0,
            qty: newQty,
            productId: productData.productDetails.productId,
          });
        }
      }
    } else {
      handleAction?.({
        action: "decrement",
        qty: qty - multiple,
        item: productData,
      });
    }
  };

  const handleRemove = () => {
    deleteProduct();
  };

  useEffect(() => {
    if (changeOrderQuantityResponse.isSuccess) {
      if (changeOrderQuantityResponse.data.data && instanceActive && productData) {
        // Handle staging orders with instance map
        let instanceToUse = instanceDetails;
        if (typeof instanceDetails === 'object' && !Array.isArray(instanceDetails) && instanceDetails !== null) {
          // This is a staging order with instance map
          const orderId = productData.orderId;
          instanceToUse = instanceDetails[orderId];
        }
        
        if (instanceToUse) {
          handleChangeQuantity(changeOrderQuantityResponse.data.data, productData);
        } else {
          console.error("No workflow instance found for product:", productData.id, "Order ID:", productData.orderId);
        }
      }
    } else if (changeOrderQuantityResponse.isError) {
      dismissAllToasts?.();
      Toaster({
        type: "danger",
        title: "",
        description: "Failed to update the product quantity.",
        duration: 10000,
      });
    }
  }, [changeOrderQuantityResponse]);

  const LoadingWidget = () => {
    return (
      <motion.div
        key="loading"
        className="flex items-center justify-center w-full py-2"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        {/* ROTATING WRAPPER */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{
            repeat: Infinity,
            duration: 1,
            ease: "linear",
          }}
        >
          <Loader className="text-disabled" />
        </motion.div>
      </motion.div>
    );
  };

  return (
    <AnimatePresence mode="wait">
      {!added ? (
        <motion.div
          key="addButton"
          variants={addToCartButtonAnimation}
          initial="hidden"
          animate="visible"
          exit="exit"
        >
          {isAnyLoading || isFirstRow ? (
           <LoadingWidget />
          ) : isFirstRow ? (
            <Button
              className="text-white color-submitButton hover:bg-submitButton/18 hover:text-submitButton font-semibold items-center cursor-pointer"
              variant={"submit"}
              onClick={handleAdd}
              disabled={isAnyLoading}
            >
              Add to Cart <Assets.RightArrow />
            </Button>
          ) : (
            <Button
              onClick={handleAdd}
              variant="ghost"
              disabled={isAnyLoading}
              className="group flex items-center gap-1 text-submitButton color-submitButton hover:bg-submitButton hover:text-card font-semibold"
            >
              Add to Cart
              <span className="items-center group-hover:hidden block">
                <Assets.SolarRoundArrow className="w-5 h-5" />
              </span>
              <span className="hidden items-center group-hover:block">
                <Assets.SolarRoundArrowBold className="w-5 h-5" />
              </span>
            </Button>
          )}
        </motion.div>
      ) : (
        <motion.div
          key="qtyControls"
          variants={addToCartButtonAnimation}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="flex items-center"
        >
          <div className="flex items-center bg-primary-foreground rounded-md overflow-hidden border border-submitButton/18">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleDecrement}
              disabled={isAnyLoading || !instanceActive}
              className="text-submitButton hover:text-submitButton bg-submitButton/8 hover:bg-submitButton/18 items-center"
            >
              <Assets.Minus className="py-1.5" />
            </Button>

            {isAnyLoading ? (
             <div className="w-[48px]"> <LoadingWidget /></div>
            ) : (
              <input
                type="number"
                value={qty}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (!isNaN(val)) setQty(val);
                }}
                onBlur={() => {
                  if (qty <= 0) {
                    deleteProduct();
                  } else {
                    if (instanceActive && instanceDetails) {
                      // Handle staging orders with instance map
                      let instanceToUse = instanceDetails;
                      if (typeof instanceDetails === 'object' && !Array.isArray(instanceDetails) && instanceDetails !== null) {
                        // This is a staging order with instance map
                        const orderId = productData.orderId;
                        instanceToUse = instanceDetails[orderId];
                      }
                      
                      if (instanceToUse) {
                        changeOrderQuantity({
                          productId: Number(productData.id),
                          qty: Number(qty),
                          productCode: productData.skuCode,
                          orderId: Number(productData.orderId),
                          orderLineId: Number(productData.orderLineId),
                          divisionId: Number(productData.divisionId),
                          cfaId: Number(productData.cfaId),
                          isNew: false,
                          isDeleted: false,
                        });
                      }
                    } else {
                      updateProductQuantityToCartApi({
                        id: Number(cartIdstate) || 0,
                        qty,
                        productId: productData.productDetails.productId,
                      });
                    }
                  }
                }}
                disabled={isAnyLoading || !instanceActive}
                className="hide-arrows w-12 text-center outline-none border-l border-r border-submitButton/18 px-2 py-1 text-sm"
              />
            )}

            <Button
              variant="ghost"
              size="icon"
              onClick={handleIncrement}
              disabled={isAnyLoading || !instanceActive}
              className="text-submitButton hover:text-submitButton bg-submitButton/8 hover:bg-submitButton/18"
            >
              <Assets.Plus />
            </Button>
          </div>

          {showInfoButton && (
            <HoverPopover
              trigger={
                <div className="ml-2 text-muted-foreground hover:text-destructive cursor-pointer">
                  {<Assets.infoOrange />}
                </div>
              }
              className="w-auto p-0 bg-black rounded-[8px]"
            >
              <div className="flex items-center font-bold gap-2 p-1 text-[12px] text-white m-1">
                <span>{modifyReason}</span>
              </div>
            </HoverPopover>
          )}

          {isDeleteVisible && (
            <Button
              variant="ghost"
              size="icon"
              onClick={handleRemove}
              disabled={isAnyLoading || !instanceActive}
              className="text-muted-foreground hover:text-destructive gap-0"
            >
              <Assets.Delete height={20} width={20} />
            </Button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
