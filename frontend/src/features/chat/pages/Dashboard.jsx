import React, { useEffect } from 'react'
import { initializeSocket } from '../services/socket'

const Dashboard = () => {
    useEffect(()=> {
        initializeSocket()
    }, [])
  return (
    <div>Dashboard</div>
  )
}

export default Dashboard