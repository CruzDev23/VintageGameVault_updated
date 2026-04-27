
import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import authorizationServices from '../../services/authorizationServices'
import { useAuth } from '../../context/authContext'
import { useNavigate } from 'react-router-dom'
import './LoginForm.css'

const LoginForm = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: '',
      password: '',
    },
  })

  const { login } = useAuth()
  const navigate = useNavigate()
  const [errorMsg, setErrorMsg] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const formOnSubmit = async (data) => {
    setIsLoading(true)
    try {
      setErrorMsg('')
      const response = await authorizationServices.login(data.email, data.password)

      if (!response?.token) {
        throw new Error('Missing token in response')
      }

      login(response.token)
      setIsLoading(false)
      navigate('/shop')
    } catch (error) {
      setIsLoading(false)
      setErrorMsg('Email or password is incorrect. Please try again.')
    }
  }

  return (
    <section className="login-page">
      <div className="login-card">
        <h2 className="login-title">Login</h2>
        <form className="login-form" onSubmit={handleSubmit(formOnSubmit)}>
          <div className="login-form__field">
            <label className="login-form__label" htmlFor="email">Email</label>
            <input
              className="login-form__input"
              id="email"
              type="email"
              {...register('email', { required: 'Email is required' })}
              disabled={isLoading}
            />
            {errors.email && <p className="login-form__error">{errors.email.message}</p>}
          </div>

          <div className="login-form__field">
            <label className="login-form__label" htmlFor="password">Password</label>
            <input
              className="login-form__input"
              id="password"
              type="password"
              {...register('password', { required: 'Password is required' })}
              disabled={isLoading}
            />
            {errors.password && <p className="login-form__error">{errors.password.message}</p>}
          </div>

          <button className="login-form__button" type="submit" disabled={isLoading}>
            {isLoading ? 'Loading...' : 'Login'}
          </button>
          {errorMsg && <div className="login-form__error login-form__error--auth">{errorMsg}</div>}
        </form>
      </div>
    </section>
  )
}

export default LoginForm