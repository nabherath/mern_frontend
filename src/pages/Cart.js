import React, { useContext, useEffect, useState } from 'react'
import SummaryApi from '../common'
import Context from '../context'
import displayLKRCurrency from '../helpers/displayCurrency'
import AddressModal from '../components/ShippingAddress/AddressModal'
import { MdDelete } from "react-icons/md";
import { CreditCardOutlined } from '@ant-design/icons';
import PaymentMethodModal from './../components/PaymentMethod/PaymentMethodModal';
import { useValidateCouponMutation } from '../store/couponSlice'
import { toast } from 'react-toastify'
import { Button, Input } from 'antd'


const Cart = () => {
    const [data, setData] = useState([])
    const [loading, setLoading] = useState(false)
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [isPaymentModalVisible, setIsPaymentModalVisible] = useState(false);
    const [selectedAddress, setSelectedAddress] = useState("No Address Selected");
    const [selectedPaymentMethod, setSelectedPaymentMethod] = useState(null);
    const [couponCode, setCouponCode] = useState('');
    const [discount, setDiscount] = useState(0);
    const [validateCoupon, { isLoading }] = useValidateCouponMutation();

    const handleValidate = async () => {
        try {
            const response = await validateCoupon(couponCode).unwrap();
            toast.success(response.message);
            if (response.success) {
                setDiscount(response.discount);
            }
        } catch (err) {
            toast.error(err.data.message);
        }
    };


    const context = useContext(Context)
    const loadingCart = new Array(context.cartProductCount).fill(null)

    const fetchData = async () => {

        const response = await fetch(SummaryApi.addToCartProductView.url, {
            method: SummaryApi.addToCartProductView.method,
            credentials: 'include',
            headers: {
                "content-type": 'application/json'
            },
        })


        const responseData = await response.json()

        if (responseData.success) {
            setData(responseData.data)
        }

    }

    const handleLoading = async () => {
        await fetchData()
    }
    useEffect(() => {
        setLoading(true)
        handleLoading()
        setLoading(false)

    }, [])

    const increaseQty = async (id, qty) => {
        const response = await fetch(SummaryApi.updateCartPRoduct.url, {
            method: SummaryApi.updateCartPRoduct.method,
            credentials: 'include',
            headers: {
                "content-type": "application/json"
            },
            body: JSON.stringify({
                _id: id,
                quantity: qty + 1
            })
        })

        const responseData = await response.json()

        if (responseData.success) {
            fetchData()
        }
    }

    const decreaseQty = async (id, qty) => {
        if (qty >= 2) {
            const response = await fetch(SummaryApi.updateCartPRoduct.url, {
                method: SummaryApi.updateCartPRoduct.method,
                credentials: 'include',
                headers: {
                    "content-type": "application/json"
                },
                body: JSON.stringify({
                    _id: id,
                    quantity: qty - 1
                })
            })

            const responseData = await response.json()

            if (responseData.success) {
                fetchData()
            }
        }
    }

    const deleteCartProduct = async (id) => {
        const response = await fetch(SummaryApi.deleteCartProduct.url, {
            method: SummaryApi.deleteCartProduct.method,
            credentials: 'include',
            headers: {
                "content-type": "application/json"
            },
            body: JSON.stringify(
                {
                    _id: id,
                }
            )
        })

        const responseData = await response.json()

        if (responseData.success) {
            fetchData()
            context.fetchUserAddToCart()
        }
    }

    const totalQty = data.reduce((previousValue, currentValue) => previousValue + currentValue.quantity, 0)
    const totalPrice = data.reduce((preve, curr) => preve + (curr?.quantity * curr?.productId?.sellingPrice), 0)
    const discountedPrice = totalPrice * ((100 - discount) / 100);

    return (
        <div className='container mx-auto'>
            <div className='text-center text-lg my-3'>
                {
                    data.length === 0 && !loading && (
                        <p className='bg-white py-5'>No Data</p>
                    )
                }
            </div>
            <div className='flex flex-col lg:flex-row gap-10 lg:justify-between p-4'>
                {/**View Product */}
                <div className='w-full max-w-3xl '>
                    {
                        loading ? (
                            loadingCart.map((el, index) => {
                                return (
                                    <div key={el + "Add To Cart Loading" + index} className='w-full bg-slate-200 h-32 my-2 border border-slate-300 animate-pulse rounded'>
                                    </div>
                                )
                            })

                        ) : (
                            data.map((product, index) => {
                                return (
                                    <div key={product._id + "Add To Cart Loading"} className='w-full bg-white h-32 my-2 border border-slate-300 rounded grid grid-cols-[128px,1fr]'>
                                        <div className='w-32 bg-slate-200 h-32'>
                                            <img src={product?.productId?.productImage[0]} className='w-full h-full object-scale-down mix-blend-multiply' />
                                        </div>
                                        <div className='px-4 py-2 relative'>
                                            {/**Delete Product */}
                                            <div className='absolute right-0 text-red-600 rounded-full p-2 hover:bg-red-600 hover:text-white cursor-pointer' onClick={() => deleteCartProduct(product?._id)}>
                                                <MdDelete />
                                            </div>
                                            <h2 className='text-lg lg:text-xl text-ellipsis line-clamp-1'>{product?.productId?.productName}</h2>
                                            <p className='capitalize text-slate-600'>{product?.productId?.category}</p>
                                            <div className='flex items-center justify-between'>
                                                <p className='text-slate-600 font-medium text-lg'>{displayLKRCurrency(product?.productId?.sellingPrice)}</p>
                                                <p className='text-slate-600 font-semibold text-lg'>{displayLKRCurrency(product?.productId?.sellingPrice * product?.quantity)}</p>
                                            </div>
                                            <div className='flex items-center gap-3 mt-1'>
                                                <button className='border border-teal-600 hover:bg-teal-500 hover:text-white text-teal-600 w-6 h-6 flex justify-center items-center rounded ' onClick={() => decreaseQty(product?._id, product?.quantity)}>-</button>
                                                <span>{product?.quantity}</span>
                                                <button className='border border-teal-600 text-teal-600 hover:bg-teal-500 hover:text-white w-6 h-6 flex justify-center items-center rounded ' onClick={() => increaseQty(product?._id, product?.quantity)}>+</button>
                                            </div>
                                        </div>
                                    </div>
                                )
                            })
                        )
                    }
                </div>

                {/**Summary */}
                <div className='mt-5 lg:mt-0 w-full max-w-sm'>
                    {
                        loading ? (
                            <div className='h-36 bg-slate-200 border border-slate-300 animate-pulse'>

                            </div>
                        ) : (
                            <div className=' bg-white'>
                                <h2 className='text-white bg-teal-600 px-4 py-1'>Summary</h2>
                                <p className='mt-3 ml-4'>Shipping Info</p>
                                <div className="flex items-center justify-between px-4 ml-2 mr-2 gap-2 mt-2 mb-4 p-2 border-2 border-teal-600 rounded-md">
                                    <p className="truncate w-3/4 text-slate-600">{selectedAddress}...</p>
                                    <span
                                        className="text-blue-600 cursor-pointer"
                                        onClick={() => setIsModalVisible(true)}
                                    >
                                        Select
                                    </span>
                                </div>

                                <div>
                                    <p className="mt-3 ml-4">Payment Info</p>
                                    <div className="flex items-center justify-between px-4 ml-2 mr-2 gap-2 mt-2 mb-4 p-2 border-2 border-teal-600 rounded-md">
                                        <p className="truncate w-3/4 text-slate-600">
                                            <CreditCardOutlined className="text-sm" /> &nbsp;
                                            {selectedPaymentMethod
                                                ? `${selectedPaymentMethod.provider} **** **** **** ${selectedPaymentMethod.accountNumber.slice(-4)}`
                                                : "No payment method selected"}
                                        </p>
                                        <span
                                            className="text-blue-600 cursor-pointer"
                                            onClick={() => setIsPaymentModalVisible(true)}
                                        >
                                            Select
                                        </span>
                                    </div>

                                    <PaymentMethodModal
                                        visible={isPaymentModalVisible}
                                        onClose={() => setIsPaymentModalVisible(false)}
                                        onSelectPaymentMethod={(method) => setSelectedPaymentMethod(method)}
                                    />

                                </div>

                                <div>
                                    <p className="mt-3 ml-4">Validate Coupon</p>
                                    <div className='flex my-3'>
                                        <Input
                                            className='mx-3'
                                            type="text"
                                            value={couponCode}
                                            onChange={(e) => setCouponCode(e.target.value)}
                                            placeholder="Enter coupon code"
                                        />

                                        <Button className='mr-3' loading={isLoading} onClick={handleValidate} disabled={isLoading}>
                                            {isLoading ? 'Validating...' : 'Validate'}
                                        </Button>
                                    </div>
                                </div>

                                <div className='flex items-center justify-between px-4 gap-2 font-medium text-lg text-slate-600'>
                                    <p>Quantity </p>
                                    <p>{totalQty}</p>
                                </div>
                                <div className='flex mb-3 items-center justify-between px-4 gap-2 font-medium text-lg text-slate-600'>
                                    <p>Total Price : </p>
                                    <p>{displayLKRCurrency(discount > 0 ? discountedPrice : totalPrice)}</p>
                                </div>


                                <button className='bg-blue-600 p-2 text-white w-full'>Payment</button>
                                {/* Address Modal */}
                                <AddressModal
                                    visible={isModalVisible}
                                    onClose={() => setIsModalVisible(false)}
                                    onAddressSelect={(address) => {
                                        const formattedAddress = `${address.houseName}, ${address.lane1}, ${address.lane2 ? address.lane2 + ', ' : ''}${address.postalCode}, Phone: ${address.phoneNumber}`;
                                        setSelectedAddress(formattedAddress);
                                    }}
                                />

                            </div>
                        )
                    }
                </div>

            </div>
        </div>
    )
}

export default Cart