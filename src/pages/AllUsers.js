import React, { useEffect, useState } from 'react'
import SummaryApi from '../common'
import { toast } from 'react-toastify'
import moment from 'moment'
import { FaRegEdit } from "react-icons/fa";
import ChangeUserRole from '../components/ChangeUserRole';
import { DeleteOutlined } from "@ant-design/icons";
import { useDeleteUserMutation } from '../store/couponSlice';



const AllUsers = () => {

  const [deleteUser] = useDeleteUserMutation();
  const [allUser, setAllUsers] = useState([])
  const [openUpdateRole, setOpenUpdateRole] = useState(false)
  const [updateUserDetails, setUpdateUserDetails] = useState({
    email: "",
    name: "",
    role: "",
    _id: ""
  })



  const fetchAllUsers = async () => {
    const fetchData = await fetch(SummaryApi.allUser.url, {
      method: SummaryApi.allUser.method,
      credentials: 'include'
    }) 

    const dataResponse = await fetchData.json()

    if (dataResponse.success) {
      setAllUsers(dataResponse.data)
    }

    if (dataResponse.error) {
      toast.error(dataResponse.message)
    }
  }

  useEffect(() => {
    fetchAllUsers()
  }, [])

  const handleDelete=async (user,index)=>{
    try {
      await deleteUser(user).unwrap();
      toast.success("User Deleted successfully");
      fetchAllUsers()
    } catch (error) {
      console.error('Failed to delete user:', error);
    }
    
  }

  return (
    <div className='pb-4 bg-white'>
      <table className='w-full userTable'>
        <thead>
          <tr className='bg-green-700 text-white'>
            <th>Sr.</th>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>created Date</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody className=''>
          {
            allUser.map((el, index) => {
              console.log(el);
              
              return (
                <tr>
                  <td>{index + 1}</td>
                  <td>{el?.name}</td>
                  <td>{el?.email}</td>
                  <td>{el?.role}</td>
                  <td>{moment(el?.createdAt).format('LL')}</td>
                  <td>
                    <button className='bg-blue-100 p-2 rounded-full cursor-pointer hover:bg-blue-300 hover:text-white'
                      onClick={() => {
                        setUpdateUserDetails(el)
                        setOpenUpdateRole(true)
                      }}
                    >
                      <FaRegEdit />
                    </button>&nbsp;
                    <button onClick={(e)=>handleDelete(el._id)}>
                      <DeleteOutlined className='text-red-600'/></button>
                  </td>
                </tr>
              )
            })
          }
        </tbody>
      </table>

      {
        openUpdateRole && (
          <ChangeUserRole
            onClose={() => setOpenUpdateRole(false)}
            name={updateUserDetails.name}
            email={updateUserDetails.email}
            role={updateUserDetails.role}
            userId={updateUserDetails._id}
            callFunc={fetchAllUsers}
          />
        )
      }

    </div>
  )
}

export default AllUsers