import React from 'react';
import { cn } from '../../utils/cn';

const Label = React.forwardRef(({ 
  className,
  required,
  children,
  ...props 
}, ref) => (
  <label
    ref={ref}
    className={cn(
      'text-sm font-semibold text-gray-700 leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
      className
    )}
    {...props}
  >
    {children}
    {required && <span className="text-red-500 ml-1">*</span>}
  </label>
));

Label.displayName = 'Label';

export { Label };

