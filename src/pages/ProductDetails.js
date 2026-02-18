import React, { useCallback, useContext, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import SummaryApi from '../common'
import { FaStar } from "react-icons/fa";
import { FaStarHalf } from "react-icons/fa6";
import { RightOutlined } from '@ant-design/icons';
import displayLKRCurrency from '../helpers/displayCurrency';
import CategoryWiseProductDisplay from '../components/CategoryWiseProductDisplay';
import addToCart from '../helpers/addToCart';
import Context from '../context';
import ReviewsModal from './../components/Review/ReviewsModal';


const ProductDetails = () => {
  const [data, setData] = useState({
    productName: "",
    brandName: "",
    category: "",
    productImage: [],
    description: "",
    price: "",
    sellingPrice: ""
  })

  const params = useParams()
  const [loading, setLoading] = useState(true)
  const productImageListLoading = new Array(4).fill(null)
  const [activeImage, setActiveImage] = useState("")
  const [isModalVisible, setIsModalVisible] = useState(false);

  const [zoomImageCoordinate, setZoomImageCoordinate] = useState({
    x: 0,
    y: 0

  })

  const [zoomImage, setZoomImage] = useState(false)

  const {fetchUserAddToCart} = useContext(Context)
  const navigate = useNavigate()

  const fetchProductDetails = async () => {
    setLoading(true)
    const response = await fetch(SummaryApi.productDetails.url, {
      method: SummaryApi.productDetails.method,
      headers: {
        "content-type": "application/json"
      },
      body:  JSON.stringify({
        productId: params?.id
      })
    })
    setLoading(false)
    const dataResponse = await response.json()


    setData(dataResponse?.data)
    setActiveImage(dataResponse?.data?.productImage[0])


  }

  console.log("data", data)

  useEffect(() => {
    fetchProductDetails()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params])

  const handleMouseEnterProduct = (imageURL) => {
    setActiveImage(imageURL,)

  }

  const handleZoomImage = useCallback((e) => {
    setZoomImage(true)
    const { left, top, width, height } = e.target.getBoundingClientRect()
    console.log("coordinate", left, top, width, height)

    const x = (e.clientX - left) / width
    const y = (e.clientY - top) / height

    setZoomImageCoordinate({
      x,
      y
    })

  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zoomImageCoordinate])

  const hadleLeaveImageZoom = ()=>{
    setZoomImage(false)
  }

  const handleAddToCart = async(e,id)=>{
    await addToCart(e,id)
    fetchUserAddToCart()
  }

  const handleByProduct = async(e,id)=>{
    await addToCart(e,id)
    fetchUserAddToCart()
    navigate("/cart")
  }

  const handleShowModal = () => setIsModalVisible(true);
  const handleCloseModal = () => setIsModalVisible(false);

  return (
    <div className='container mx-auto p-4'>

      <div className='min-h-[200px] flex flex-col lg:flex-row gap-2'>
        <div className='h-96 flex flex-col lg:flex-row-reverse gap-4'>
          <div className='h-[300px] w-[300px] lg:h-96 lg:w-96 bg-slate-200 relative p-2'>
            <img src={activeImage} className='h-full w-full object-scale-down mix-blend-multiply' onMouseMove={handleZoomImage} onMouseLeave={hadleLeaveImageZoom}/>

            {/**product zoom */}
            {
              zoomImage && (
                <div className='hidden lg:block absolute min-w-[500px] min-h-[400px] bg-slate-200 p-1 -right-[510px] top-0 overflow-hidden'>
                  <div
                    className='w-full h-full min-h-[400px] min-w-[500px] mix-blend-multiply scale-125'
                    style={{
                      backgroundImage: `url(${activeImage})`,
                      backgroundRepeat: 'no-repeat',
                      backgroundPosition: `${zoomImageCoordinate.x * 100}% ${zoomImageCoordinate.y * 100}%`

                    }}
                  >

                  </div>
                </div>
              )
            }


          </div>
          <div className='h-full'>
            {
              loading ? (
                <div className='flex gap-2 lg:flex-col overflow-scroll scrollbar-none h-full'>
                  {
                    productImageListLoading.map((el,index) => {
                      return (
                        <div className='h-20 w-20 bg-slate-200 rounded animate-pulse' key={"loadingImage"+index}>

                        </div>
                      )
                    })
                  }
                </div>

              ) : (
                <div className='flex gap-2 lg:flex-col overflow-scroll scrollbar-none h-full'>
                  {
                    data?.productImage?.map((imgURL, index) => {
                      return (
                        <div className='h-20 w-20 bg-slate-200 rounded p-1' key={imgURL}>
                          <img src={imgURL} className='w-full h-full object-scale-down mix-blend-multiply cursor-pointer' onMouseEnter={() => handleMouseEnterProduct(imgURL)} onClick={() => handleMouseEnterProduct(imgURL)} />
                        </div>
                      )
                    })
                  }
                </div>
              )
            }
          </div>
        </div>
        {
          loading ? (
            <div className='grid gap-1 w-full'>
              <p className=' px-5 py-2 h-6 lg:h-8 w-full rounded-full inline-block  bg-slate-200 animate-pulse'></p>
              <h2 className='text-2xl lg:text-4xl font-medium h-6 lg:h-8 bg-slate-200 animate-pulse w-full'></h2>
              <p className='capitalize bg-slate-200 animate-pulse min-w-[100px] h-6 lg:h-8 w-full'></p>

              <div className='text-red-500 flex items-center gap-1 bg-slate-200 animate-pulse h-6 lg:h-8 w-full'>
              </div>

              <div className='flex items-center gap-2 text-xl lg:text-2xl font-medium my-1  animate-pulse h-6 lg:h-8 w-full'>
                <p className='text-red-400 bg-slate-200 w-full'></p>
                <p className='text-slate-500 line-through bg-slate-200 w-full'></p>
              </div>

              <div className='flex items-center gap-3 my-2 w-full'>
                <button className='h-6 lg:h-8 bg-slate-200 rounded animate-pulse w-full'></button>
                <button className='h-6 lg:h-8 bg-slate-200 rounded animate-pulse w-full'></button>
              </div>

              <div className='w-full'>
                <p className='text-slate-600 font-medium my-1 h-6 lg:h-8 bg-slate-200 rounded animate-pulse w-full'> :</p>
                <p className='h-10 lg:h-12 bg-slate-200 rounded animate-pulse w-full'></p>
              </div>
            </div>
          ) : (
            <div className='flex flex-col gap-1'>
              <p className='bg-teal-400 text-white px-2 rounded-full inline-block w-fit'>{data?.brandName}</p>
              <h2 className='text-2xl lg:text-4xl font-medium'>{data?.productName}</h2>
              <p className='capitalize text-slate-400'>{data?.category}</p>

              <div className='text-red-500 flex items-center gap-1'>
                <FaStar />
                <FaStar />
                <FaStar />
                <FaStar />
                <FaStarHalf />
              </div>

              <div className='flex items-center gap-2 text-xl lg:text-2xl font-medium my-1'>
                <p className='text-red-400'>{displayLKRCurrency(data?.sellingPrice)}</p>
                <p className='text-slate-500 line-through'>{displayLKRCurrency(data?.price)}</p>
              </div>

              <div className='flex items-center gap-3 my-2'>
                <button className='border-2 border-teal-600 rounded px-3 py-1 min-w-[120px] text-teal-700 font-medium hover:bg-teal-600 hover:text-white' onClick={(e)=>handleByProduct(e,data?._id)}>Buy</button>
                <button className='border-2 border-teal-600 rounded px-3 py-1 min-w-[120px] text-white bg-teal-600 font-medium hover:text-teal-600 hover:bg-white' onClick={(e)=>handleAddToCart(e,data?._id)}>Add To Cart</button>
              </div>

            <div className='flex items-start'>
              <button type="primary" className="mb-2 text-teal-600" onClick={handleShowModal}>
                View Reviews <RightOutlined />
              </button>
            </div>

              <div>
                <p className='text-slate-600 font-medium my-1'>Description :</p>
                <p>{data?.description}</p>
              </div>
            </div>
          )
        }
      </div>

        {
          data.category && (
            <CategoryWiseProductDisplay category={data?.category} heading={"Recommended"}/>
          )
        }
      
      <ReviewsModal
        visible={isModalVisible}
        onClose={handleCloseModal}
        productId={params?.id}
      />

    </div>
  )
}

export default ProductDetails