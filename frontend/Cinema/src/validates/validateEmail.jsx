
export const validateEmail = (email, setEmailError) => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    if (!email || email.trim() === '') {
        setEmailError('Email must not be blank');
        return false;
    }

    if (!emailRegex.test(email)) {
        setEmailError('Invalid email format');
        return false;
    }

    setEmailError('');
    return true;
};