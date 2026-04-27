import { useCallback, useReducer } from 'react'

const createInitialState = (initialValues) => ({
    values: initialValues,
    error: null,
    isLoading: false,
})

const formReducer = (state, action) => {
    switch (action.type) {
        case 'set_field':
            return {
                ...state,
                values: {
                    ...state.values,
                    [action.name]: action.value,
                },
            }
        case 'submit_start':
            return { ...state, error: null, isLoading: true }
        case 'submit_error':
            return { ...state, error: action.message, isLoading: false }
        case 'submit_success':
            return { ...state, isLoading: false }
        case 'reset_values':
            return {
                ...state,
                values: action.values,
            }
        default:
            return state
    }
}

function useFormState(initialValues) {
    const [state, dispatch] = useReducer(formReducer, createInitialState(initialValues))

    const handleChange = useCallback((e) => {
        const { name, value } = e.target
        dispatch({ type: 'set_field', name, value })
    }, [])

    const handleSubmit = useCallback(async (e, onSubmit) => {
        e.preventDefault()
        dispatch({ type: 'submit_start' })

        try {
            await onSubmit(state.values)
            dispatch({ type: 'submit_success' })
        } catch (err) {
            dispatch({
                type: 'submit_error',
                message: err.response?.data?.message || 'Something went wrong',
            })
        }
    }, [state.values])

    const reset = useCallback(() => {
        dispatch({ type: 'reset_values', values: initialValues })
    }, [initialValues])

    return {
        values: state.values,
        error: state.error,
        isLoading: state.isLoading,
        handleChange,
        handleSubmit,
        reset,
    }
}

export default useFormState
