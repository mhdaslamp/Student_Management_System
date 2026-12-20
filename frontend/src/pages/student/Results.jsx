import { useState, useEffect } from 'react';
import axios from '../../api/axios';
import StudentLayout from './StudentLayout';

const StudentResults = () => {
    const [results, setResults] = useState([]);
    const [selectedResult, setSelectedResult] = useState(null);

    useEffect(() => {
        const fetchResults = async () => {
            try {
                const res = await axios.get('/academic/result/student');
                setResults(res.data);
            } catch (error) { console.error(error); }
        };
        fetchResults();
    }, []);

    const semesters = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8'];

    const getResultForSemester = (sem) => {
        return results.find(r => r.title.includes(sem));
    };

    return (
        <StudentLayout title="KTU Results">
            <div className="grid grid-cols-8 gap-1.5 sm:gap-2 max-w-xl">
                {semesters.map((sem) => {
                    const result = getResultForSemester(sem);
                    const isPublished = !!result;
                    const isSelected = isPublished && selectedResult?._id === result._id;

                    return (
                        <button
                            key={sem}
                            onClick={() => isPublished && setSelectedResult(result)}
                            disabled={!isPublished}
                            className={`
                                relative aspect-square min-w-0 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-all duration-200 border
                                ${isSelected
                                    ? 'bg-black border-black text-white cursor-pointer'
                                    : isPublished
                                        ? 'bg-white border-[#d0d3d9] hover:border-black cursor-pointer group'
                                        : 'bg-gray-50 border-gray-200 cursor-not-allowed opacity-60'}
                            `}
                        >
                            <span className={`text-sm font-bold ${isSelected ? 'text-white' : isPublished ? 'text-black' : 'text-gray-400'}`}>
                                {sem}
                            </span>
                            <span className={`text-[10px] font-semibold ${isSelected ? 'text-gray-300' : isPublished ? 'text-gray-500' : 'text-gray-400'}`}>
                                {isPublished ? 'View' : 'N/A'}
                            </span>

                            {/* Status Indicator */}
                            {isPublished && (
                                <div className={`absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full ${isSelected ? 'bg-green-400' : 'bg-green-500'}`}></div>
                            )}
                        </button>
                    );
                })}
            </div>

            {/* Result Details Section */}
            {selectedResult && (
                <div className="mt-8 bg-white rounded-xl border border-[#d0d3d9] overflow-hidden">
                    {/* Header */}
                    <div className="bg-black p-6 md:p-8 text-white">
                        <div className="flex justify-between items-start">
                            <div>
                                <h2 className="text-base sm:text-lg font-bold">{selectedResult.title}</h2>
                                <p className="text-gray-300 text-xs mt-0.5">Published on {new Date(selectedResult.date).toLocaleDateString()}</p>
                            </div>
                            <button
                                onClick={() => setSelectedResult(null)}
                                className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-[8px] text-sm font-semibold transition-colors"
                            >
                                Close View
                            </button>
                        </div>

                        <div className="mt-6 flex items-center gap-12">
                            <div>
                                <p className="text-4xl font-bold">{selectedResult.sgpa?.toFixed(2) || 'N/A'}</p>
                                <p className="text-gray-300 text-xs font-semibold uppercase tracking-wider mt-1">SGPA</p>
                            </div>
                            <div className="h-12 w-px bg-white/20"></div>
                            <div>
                                <p className="text-3xl font-bold">{selectedResult.totalCredits || 0}</p>
                                <p className="text-gray-300 text-xs font-semibold uppercase tracking-wider mt-1">Total Credits</p>
                            </div>
                        </div>
                    </div>

                    {/* Body */}
                    <div className="p-6 sm:p-8">
                        <div className="space-y-3">
                            <div className="grid grid-cols-12 gap-4 text-xs font-bold text-gray-400 pb-3 border-b border-gray-100">
                                <div className="col-span-8 px-4">Subject</div>
                                <div className="col-span-4 text-center">Grade</div>
                            </div>
                            {selectedResult.subjects.map((sub, sIdx) => (
                                <div key={sIdx} className="grid grid-cols-12 gap-4 items-center py-3 hover:bg-gray-50 rounded-xl transition-colors">
                                    <div className="col-span-8 px-4">
                                        <p className="font-semibold text-gray-800 text-sm">{sub.name || sub.subCode}</p>
                                        {sub.name && <p className="text-xs text-gray-400 font-medium">{sub.subCode}</p>}
                                    </div>
                                    <div className="col-span-4 text-center">
                                        <span className={`
                                            inline-block w-12 py-1.5 rounded-lg text-xs font-bold
                                            ${['F', 'FE', 'I', 'Absent'].includes(sub.grade) ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}
                                        `}>
                                            {sub.grade}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </StudentLayout>
    );
};

export default StudentResults;
