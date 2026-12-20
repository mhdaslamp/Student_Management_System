import { useState, useEffect, useCallback } from 'react';
import { Building2 } from 'lucide-react';
import axios from '../api/axios';
import { PerformanceCard, DepartmentCard, SubjectCard, TopPerformersCard } from './CleanAnalysisCards';
import { formatResultTitle } from '../utils/formatters';

const KTUAnalysisView = ({ defaultScope = 'college' }) => {
    const [publishedResults, setPublishedResults] = useState([]);
    const [activeResultId, setActiveResultId] = useState(null);
    const [analysisData, setAnalysisData] = useState(null);
    const [loadingAnalysis, setLoadingAnalysis] = useState(false);
    const [showAllResults, setShowAllResults] = useState(false);
    const [selectedScope, setSelectedScope] = useState(defaultScope);

    useEffect(() => {
        const fetchResults = async () => {
            try {
                const res = await axios.get('/academic/result/overview');
                const published = (res.data || []).filter(r => r.status === 'published' || !r.status);
                setPublishedResults(published);
            } catch (err) {
                console.error('Error fetching results:', err);
            }
        };
        fetchResults();
    }, []);

    const fetchAnalysis = useCallback(async (result, scope = selectedScope) => {
        if (!result) return;
        setLoadingAnalysis(true);
        setAnalysisData(null);
        try {
            const endpoint = scope === 'college' ? '/academic/result/analysis/college' : '/academic/result/analysis/department';
            const params = { title: result.title, type: result.type };
            if (scope !== 'college') params.dept = scope;
            const res = await axios.get(endpoint, { params });
            setAnalysisData(res.data);
        } catch (err) {
            console.error('Error fetching analysis:', err);
        } finally {
            setLoadingAnalysis(false);
        }
    }, [selectedScope]);

    const activeResult = publishedResults.find(r => `${r.title}|${r.type}` === activeResultId);

    useEffect(() => {
        if (activeResult) fetchAnalysis(activeResult, selectedScope);
    }, [activeResult, fetchAnalysis, selectedScope]);

    const passRate = analysisData?.passFail?.[0]?.value ?? 0;
    const failRate = analysisData?.passFail?.[1]?.value ?? 0;
    const totalStudents = (passRate + failRate) || 0;
    const passPercent = totalStudents ? Math.round((passRate / totalStudents) * 100) : 0;
    const failPercent = totalStudents ? Math.round((failRate / totalStudents) * 100) : 0;

    const deptData = (analysisData?.deptBreakdown || []).map(d => ({
        dept: d.dept,
        pass: d.pass || 0,
        fail: d.fail || 0,
        total: (d.pass || 0) + (d.fail || 0),
    }));

    const subjectData = (analysisData?.subjectAnalysis || []).map(s => ({
        code: s.code,
        name: s.name,
        pass: s.pass || 0,
        fail: s.fail || 0,
        total: (s.pass || 0) + (s.fail || 0),
    }));

    const performers = analysisData?.topPerformers || [];
    const visibleResults = showAllResults ? publishedResults : publishedResults.slice(0, 3);

    const publishedCard = (
        <div className="border border-[#d0d3d9] rounded-[16px] overflow-hidden flex flex-col bg-white" style={{ height: 342 }}>
            <div className="px-6 py-[22px] border-b border-[#d0d3d9] shrink-0 flex items-center justify-between gap-3">
                <p className="font-medium text-2xl text-black" style={{ fontFamily: "'Inter', sans-serif" }}>Published Results</p>
                <div className="flex items-center gap-2 bg-gray-50 border border-[#d0d3d9] rounded-xl px-3 py-1.5 shrink-0">
                    <Building2 size={16} className="text-gray-500" />
                    <select
                        value={selectedScope}
                        onChange={(e) => setSelectedScope(e.target.value)}
                        className="bg-transparent text-xs sm:text-sm font-semibold text-black outline-none cursor-pointer"
                        style={{ fontFamily: "'Inter', sans-serif" }}
                    >
                        <option value="college">College-Wide</option>
                        <option value="CS">Computer Science (CSE)</option>
                        <option value="EC">Electronics (ECE)</option>
                        <option value="EE">Electrical (EEE)</option>
                        <option value="ME">Mechanical (ME)</option>
                        <option value="CE">Civil (CE)</option>
                        <option value="IT">Information Tech (IT)</option>
                    </select>
                </div>
            </div>
            <table className="w-full table-fixed shrink-0">
                <thead>
                    <tr>
                        <th className="text-left px-6 py-3 font-semibold text-sm text-black border-b border-[#d0d3d9] w-[45%]" style={{ fontFamily: "'Inter', sans-serif" }}>Result</th>
                        <th className="text-left px-4 py-3 font-semibold text-sm text-black border-b border-[#d0d3d9] w-[25%]" style={{ fontFamily: "'Inter', sans-serif" }}>Date</th>
                        <th className="border-b border-[#d0d3d9] w-[30%]" />
                    </tr>
                </thead>
            </table>
            <div className="flex-1 min-h-0 overflow-y-auto" style={{ scrollbarWidth: 'none' }}>
                {publishedResults.length === 0 ? (
                    <div className="flex items-center justify-center h-full">
                        <p className="text-[#9c9c9c] text-sm" style={{ fontFamily: "'Inter', sans-serif" }}>No published results found.</p>
                    </div>
                ) : (
                    <table className="w-full table-fixed">
                        <tbody>
                            {visibleResults.map(item => {
                                const id = `${item.title}|${item.type}`;
                                const isActive = activeResultId === id;
                                return (
                                    <tr key={id} className="border-b border-[#d0d3d9] last:border-0">
                                        <td className="px-6 py-3 text-[#616161] text-sm leading-5 w-[45%]" style={{ fontFamily: "'Inter', sans-serif" }}>
                                            {formatResultTitle(item.title)}
                                        </td>
                                        <td className="px-4 py-3 text-[#616161] text-xs w-[25%]" style={{ fontFamily: "'Inter', sans-serif" }}>
                                            {item.date ? new Date(item.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                                        </td>
                                        <td className="px-4 py-3 text-right w-[30%]">
                                            <button
                                                onClick={() => setActiveResultId(id)}
                                                className={`px-5 py-1.5 rounded-[56px] border text-xs font-semibold transition-colors ${isActive
                                                    ? 'bg-black text-white border-black'
                                                    : 'bg-white text-black border-black hover:bg-gray-50'
                                                    }`}
                                                style={{ fontFamily: "'Inter', sans-serif" }}
                                            >
                                                {isActive ? 'Viewing' : 'View'}
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </div>
            {publishedResults.length > 3 && (
                <div className="px-6 py-2.5 border-t border-[#d0d3d9] shrink-0 flex justify-end">
                    <button
                        onClick={() => setShowAllResults(prev => !prev)}
                        className="text-xs font-semibold text-black hover:underline"
                        style={{ fontFamily: "'Inter', sans-serif" }}
                    >
                        {showAllResults ? 'Show less' : `Show all (${publishedResults.length})`}
                    </button>
                </div>
            )}
        </div>
    );

    return (
        <div className="flex flex-col gap-6">
            {/* Row 1: Published Results | Performance Pie */}
            <div className="flex flex-col md:flex-row gap-6 items-stretch">
                <div className="flex-[2_1_0%] min-w-0">{publishedCard}</div>
                <div className="shrink-0 flex flex-col w-full md:w-[300px]" style={{ minHeight: 342 }}>
                    {loadingAnalysis ? (
                        <div className="border border-[#d0d3d9] rounded-[16px] animate-pulse bg-gray-50 h-full" />
                    ) : analysisData ? (
                        <PerformanceCard passRate={passPercent} failRate={failPercent} />
                    ) : (
                        <div className="border border-[#d0d3d9] rounded-[16px] bg-white flex items-center justify-center h-full min-h-[240px]">
                            <p className="text-[#9c9c9c] text-xs text-center px-4" style={{ fontFamily: "'Inter', sans-serif" }}>
                                {activeResult ? 'No data available' : 'Select a result to view performance'}
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Row 2: Department / Subject Chart (left) | Top Performers (right) */}
            {loadingAnalysis ? (
                <div className="flex flex-col xl:flex-row gap-6" style={{ minHeight: 490 }}>
                    <div className="flex-[615_1_0%] min-w-0 border border-[#d0d3d9] rounded-[16px] animate-pulse bg-gray-50 min-h-[300px]" />
                    <div className="flex-[490_1_0%] min-w-0 border border-[#d0d3d9] rounded-[16px] animate-pulse bg-gray-50 min-h-[300px]" />
                </div>
            ) : analysisData ? (
                <div className="flex flex-col xl:flex-row gap-6 xl:items-stretch" style={{ minHeight: 490 }}>
                    <div className="w-full xl:flex-[615_1_0%] min-w-0">
                        {selectedScope === 'college' ? (
                            <DepartmentCard deptData={deptData} chartHeight={432} />
                        ) : (
                            <SubjectCard subjectData={subjectData} chartHeight={432} />
                        )}
                    </div>
                    <div className="w-full xl:flex-[490_1_0%] min-w-0 flex flex-col min-h-0">
                        <TopPerformersCard performers={performers} />
                    </div>
                </div>
            ) : (
                <div className="border border-[#d0d3d9] rounded-[16px] bg-white flex items-center justify-center py-16">
                    <p className="text-[#9c9c9c] text-sm text-center px-4" style={{ fontFamily: "'Inter', sans-serif" }}>
                        {publishedResults.length === 0
                            ? 'No published results available.'
                            : activeResult
                                ? `No data found for ${selectedScope === 'college' ? 'this exam' : 'the selected department'} in this result.`
                                : 'Select a result above to view analytics and top performers.'}
                    </p>
                </div>
            )}
        </div>
    );
};

export default KTUAnalysisView;
