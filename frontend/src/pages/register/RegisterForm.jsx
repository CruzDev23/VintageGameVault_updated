import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/authContext'
import authorizationServices from '../../services/authorizationServices'
import './RegisterForm.css'

const RegisterForm = () => {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  })

  const navigate = useNavigate()
  const { login } = useAuth()
  const [errorMsg, setErrorMsg] = useState('')

  const registerFormOnSubmit = async (data) => {
    try {
      setErrorMsg('')
      const response = await authorizationServices.register(
        data.username,
        data.email,
        data.password,
      )
      if (!response?.token) {
        throw new Error('Missing token in response')
      }
      console.log('Successfully registered:', response)
      login(response.token)
      navigate('/shop')
    } catch (error) {
      console.error('Registration failed:', error)
      setErrorMsg('Registration failed. Email may already exist.')
    }
  }

  return (
    <section className="register-page">
      <div className="register-card">
        <h2 className="register-title">Register</h2>
        <form className="register-form" onSubmit={handleSubmit(registerFormOnSubmit)}>
          <div className="register-field">
            <label htmlFor="username">Username</label>
            <input
              className="register-input"
              id="username"
              type="text"
            {...register('username', {
              required: 'Username is required',
              minLength: {
                value: 3,
                message: 'Username must have at least 3 characters',
              },
            })}
          />
            {errors.username && <p className="register-error">{errors.username.message}</p>}
          </div>
          <div className="register-field">
            <label htmlFor="email">Email</label>
            <input
              className="register-input"
              id="email"
              type="email"
            {...register('email', {
              required: 'Email is required',
              pattern: {
                value: /^\S+@\S+\.\S+$/,
                message: 'Invalid email format',
              },
            })}
          />
            {errors.email && <p className="register-error">{errors.email.message}</p>}
          </div>
          <div className="register-field">
            <label htmlFor="password">Password</label>
            <input
              className="register-input"
              id="password"
              type="password"
            {...register('password', {
              required: 'Password is required',
              minLength: {
                value: 6,
                message: 'Password must have at least 6 characters',
              },
            })}
          />
            {errors.password && <p className="register-error">{errors.password.message}</p>}
          </div>
          <div className="register-field">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              className="register-input"
              id="confirmPassword"
              type="password"
            {...register('confirmPassword', {
              required: 'Confirm Password is required',
              validate: (value) =>
                value === watch('password') || 'Passwords do not match',
            })}
          />
            {errors.confirmPassword && <p className="register-error">{errors.confirmPassword.message}</p>}
          </div>
          <button className="register-button" type="submit">Register</button>
          {errorMsg && <p className="register-error register-error--submit">{errorMsg}</p>}
        </form>
      </div>
    </section>
  )
}

export default RegisterForm