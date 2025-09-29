import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react'
import { motion } from 'framer-motion'

const Pagination = ({
  currentPage,
  totalPages,
  onNextPage,
  onPreviousPage,
  onGoToPage,
  onChangeItemsPerPage,
  itemsPerPage
}) => {
  // Calculate page range to display
  const getPageRange = () => {
    const range = []
    const maxPagesToShow = window.innerWidth < 640 ? 3 : 5
    
    // Determine start and end of page range
    let start = Math.max(1, currentPage - Math.floor(maxPagesToShow / 2))
    let end = Math.min(totalPages, start + maxPagesToShow - 1)
    
    // Adjust start if we're at the end
    if (end === totalPages) {
      start = Math.max(1, end - maxPagesToShow + 1)
    }
    
    // Create page range
    for (let i = start; i <= end; i++) {
      range.push(i)
    }
    
    return range
  }

  return (
    <div className="flex flex-col sm:flex-row justify-between items-center space-y-3 sm:space-y-0">
      <div className="flex items-center space-x-2 text-xs sm:text-sm">
        <span>Page {currentPage} of {totalPages}</span>
        <select
          value={itemsPerPage}
          onChange={(e) => onChangeItemsPerPage(e.target.value)}
          className="bg-purple-900 border border-purple-700 text-white rounded-md px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-pink-500"
        >
          <option value="10">10 per page</option>
          <option value="20">20 per page</option>
          <option value="50">50 per page</option>
          <option value="100">100 per page</option>
        </select>
      </div>
      
      <div className="flex space-x-1">
        {/* First page button */}
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          disabled={currentPage === 1}
          onClick={() => onGoToPage(1)}
          className={`p-1 sm:p-2 rounded-md ${
            currentPage === 1 
              ? 'bg-purple-900 text-gray-500 cursor-not-allowed' 
              : 'bg-purple-700 hover:bg-purple-600 text-white'
          }`}
          aria-label="First page"
        >
          <ChevronsLeft size={16} />
        </motion.button>
        
        {/* Previous page button */}
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          disabled={currentPage === 1}
          onClick={onPreviousPage}
          className={`p-1 sm:p-2 rounded-md ${
            currentPage === 1 
              ? 'bg-purple-900 text-gray-500 cursor-not-allowed' 
              : 'bg-purple-700 hover:bg-purple-600 text-white'
          }`}
          aria-label="Previous page"
        >
          <ChevronLeft size={16} />
        </motion.button>
        
        {/* Page numbers - only show on larger screens */}
        <div className="hidden sm:flex">
          {getPageRange().map(page => (
            <motion.button
              key={page}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => onGoToPage(page)}
              className={`w-8 h-8 rounded-md flex items-center justify-center text-xs ${
                currentPage === page 
                  ? 'neon-border-secondary bg-cyan-600 text-white' 
                  : 'bg-purple-800 hover:bg-purple-700 text-white'
              }`}
            >
              {page}
            </motion.button>
          ))}
        </div>
        
        {/* Current page indicator for mobile */}
        <div className="sm:hidden flex items-center justify-center px-2 text-xs">
          {currentPage} / {totalPages}
        </div>
        
        {/* Next page button */}
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          disabled={currentPage === totalPages}
          onClick={onNextPage}
          className={`p-1 sm:p-2 rounded-md ${
            currentPage === totalPages 
              ? 'bg-purple-900 text-gray-500 cursor-not-allowed' 
              : 'bg-purple-700 hover:bg-purple-600 text-white'
          }`}
          aria-label="Next page"
        >
          <ChevronRight size={16} />
        </motion.button>
        
        {/* Last page button */}
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          disabled={currentPage === totalPages}
          onClick={() => onGoToPage(totalPages)}
          className={`p-1 sm:p-2 rounded-md ${
            currentPage === totalPages 
              ? 'bg-purple-900 text-gray-500 cursor-not-allowed' 
              : 'bg-purple-700 hover:bg-purple-600 text-white'
          }`}
          aria-label="Last page"
        >
          <ChevronsRight size={16} />
        </motion.button>
      </div>
    </div>
  )
}

export default Pagination