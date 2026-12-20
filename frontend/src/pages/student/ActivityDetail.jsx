import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "../../api/axios";
import {
    ChevronLeft, Edit2, Trash2, FileText, ExternalLink,
    Calendar, Building2, Star, Award, BarChart2, AlertCircle,
} from "lucide-react";
import { ACTIVITY_STATUS_LABELS, ACTIVITY_GROUP_LABELS } from "../../config/constants";
import StudentLayout from "./StudentLayout";

const DetailRow = ({ label, value, icon: Icon }) => {
    if (!value) return null;
    return (
        <div className="flex items-start gap-3 py-3 border-b border-gray-50 last:border-0">
            {Icon && <div className="h-8 w-8 bg-gray-50 rounded-xl flex items-center justify-center shrink-0"><Icon className="h-4 w-4 text-gray-400"/></div>}
            <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-400 font-medium mb-0.5">{label}</p>
                <p className="text-sm font-semibold text-gray-800 break-words">{value}</p>
            </div>
        </div>
    );
};

const DeleteModal = ({ activityName, onConfirm, onCancel, loading }) => (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
                <div className="h-12 w-12 bg-red-100 rounded-2xl flex items-center justify-center">
                    <Trash2 className="h-6 w-6 text-red-500"/>
                </div>
                <div>
                    <h3 className="font-bold text-gray-900">Delete Activity?</h3>
                    <p className="text-sm text-gray-500">This cannot be undone.</p>
                </div>
            </div>
            <p className="text-sm text-gray-700 bg-gray-50 rounded-xl p-3 mb-5 font-medium">&ldquo;{activityName}&rdquo;</p>
            <div className="flex gap-3">
                <button onClick={onCancel} className="flex-1 py-3 rounded-2xl border border-gray-200 text-gray-700 font-semibold hover:bg-gray-50 transition-colors">Cancel</button>
                <button onClick={onConfirm} disabled={loading} className="flex-1 py-3 rounded-2xl bg-red-500 text-white font-semibold hover:bg-red-600 transition-colors disabled:opacity-50">
                    {loading ? "Deleting..." : "Delete"}
                </button>
            </div>
        </div>
    </div>
);

const ActivityDetail = () => {
    const navigate = useNavigate();
    const { id }   = useParams();
    const [activity, setActivity] = useState(null);
    const [loading, setLoading]   = useState(true);
    const [error, setError]       = useState("");
    const [showDelete, setShowDelete] = useState(false);
    const [deleting, setDeleting]     = useState(false);

    useEffect(() => {
        (async () => {
            try {
                const res = await axios.get(`/activity-points/${id}`);
                setActivity(res.data.activity);
            } catch (err) {
                setError("Failed to load activity.");
                console.error(err);
            } finally {
                setLoading(false);
            }
        })();
    }, [id]);

    const handleDelete = async () => {
        try {
            setDeleting(true);
            await axios.delete(`/activity-points/${id}`);
            navigate("/student/activity-points", { replace: true });
        } catch (err) {
            setError(err.response?.data?.message || "Delete failed.");
            setShowDelete(false);
        } finally {
            setDeleting(false);
        }
    };

    const formatDate = (d) => d ? new Date(d).toLocaleDateString("en-IN", { day:"2-digit", month:"long", year:"numeric" }) : null;

    if (loading) {
        return (
            <StudentLayout title="Activity Details">
                <div className="flex items-center justify-center py-20">
                    <div className="animate-spin h-8 w-8 border-4 border-black border-t-transparent rounded-full" />
                </div>
            </StudentLayout>
        );
    }

    if (error && !activity) {
        return (
            <StudentLayout title="Activity Details">
                <div className="flex flex-col items-center justify-center gap-4 py-20">
                    <AlertCircle className="h-12 w-12 text-red-400" />
                    <p className="text-gray-600 font-medium">{error}</p>
                    <button onClick={() => navigate(-1)} className="text-black font-semibold underline">Go Back</button>
                </div>
            </StudentLayout>
        );
    }

    const statusMeta = ACTIVITY_STATUS_LABELS[activity.status] || { label: activity.status, color: "bg-gray-100 text-gray-600" };
    const canEdit = ["DRAFT","SUBMITTED"].includes(activity.status);
    const evidenceUrl = `/api/activity-points/${id}/evidence`;

    const dateText = () => {
        if (activity.startDate && activity.endDate) return `${formatDate(activity.startDate)} - ${formatDate(activity.endDate)}`;
        if (activity.activityDate) return formatDate(activity.activityDate);
        return null;
    };

    return (
        <StudentLayout title="Activity Details">
            <div className="max-w-2xl space-y-4">
                {/* Back & Actions */}
                <div className="flex items-center justify-between mb-2">
                    <button onClick={() => navigate(-1)} className="p-2 rounded-[8px] bg-white border border-[#d0d3d9] hover:bg-gray-100 transition-colors">
                        <ChevronLeft className="h-5 w-5 text-black" />
                    </button>
                    <div className="flex gap-2">
                        {canEdit && (
                            <button
                                onClick={() => navigate(`/student/activity-points/${id}/edit`)}
                                className="px-4 py-2 rounded-[8px] bg-white border border-[#d0d3d9] hover:border-black transition-colors flex items-center gap-2 text-sm font-semibold text-black"
                            >
                                <Edit2 className="h-4 w-4" />
                                <span>Edit</span>
                            </button>
                        )}
                        {canEdit && (
                            <button
                                onClick={() => setShowDelete(true)}
                                className="p-2 rounded-[8px] bg-white border border-[#d0d3d9] hover:border-red-500 hover:text-red-600 transition-colors text-gray-600"
                            >
                                <Trash2 className="h-4 w-4" />
                            </button>
                        )}
                    </div>
                </div>

                {/* Header Card */}
                <div className="bg-black text-white rounded-xl p-6">
                    <div className="flex flex-wrap items-center gap-2 mb-3">
                        <span className="bg-white/15 text-white text-xs font-bold px-3 py-1 rounded-full">
                            Group {activity.activityGroup} · Rule {activity.ktuRuleId}
                        </span>
                        <span className={`text-xs font-bold px-3 py-1 rounded-full ${statusMeta.color}`}>
                            {statusMeta.label}
                        </span>
                    </div>
                    <h1 className="text-white font-bold text-lg sm:text-xl leading-snug mb-1">{activity.activityName}</h1>
                    <p className="text-gray-300 text-xs sm:text-sm">{activity.activityLabel}</p>
                </div>

                {/* Group badge */}
                <div className="bg-white rounded-xl p-4 border border-[#d0d3d9]">
                    <p className="text-xs text-gray-400 font-medium mb-1">Activity Group</p>
                    <p className="text-sm font-bold text-gray-800">{ACTIVITY_GROUP_LABELS[activity.activityGroup]}</p>
                </div>

                {/* Core details */}
                <div className="bg-white rounded-xl p-5 border border-[#d0d3d9]">
                    <h2 className="font-bold text-gray-700 text-sm mb-2">Details</h2>
                    <DetailRow label="Semester" value={activity.semester} icon={Star}/>
                    <DetailRow label="Date" value={dateText()} icon={Calendar}/>
                    <DetailRow label="Organizer" value={activity.organizer} icon={Building2}/>
                </div>

                {/* Conditional result fields */}
                {(activity.eventLevel || activity.achievementType || activity.stageOrPhase || activity.scoreOrRank) && (
                    <div className="bg-white rounded-xl p-5 border border-[#d0d3d9]">
                        <h2 className="font-bold text-gray-700 text-sm mb-2">Result & Achievement</h2>
                        <DetailRow label="Event Level" value={activity.eventLevel} icon={BarChart2}/>
                        <DetailRow label="Achievement" value={activity.achievementType} icon={Award}/>
                        <DetailRow label="Stage / Phase" value={activity.stageOrPhase} icon={Award}/>
                        <DetailRow label="Score / Band / Rank" value={activity.scoreOrRank} icon={BarChart2}/>
                    </div>
                )}

                {/* Notes */}
                {activity.otherDescription && (
                    <div className="bg-white rounded-xl p-5 border border-[#d0d3d9]">
                        <h2 className="font-bold text-gray-700 text-sm mb-2">Additional Notes</h2>
                        <p className="text-sm text-gray-600 leading-relaxed">{activity.otherDescription}</p>
                    </div>
                )}

                {/* Evidence */}
                <div className="bg-white rounded-xl p-5 border border-[#d0d3d9]">
                    <h2 className="font-bold text-gray-700 text-sm mb-3">Supporting Evidence</h2>
                    <a
                        href={evidenceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 bg-gray-50 border border-[#d0d3d9] rounded-xl p-3 hover:border-black transition-colors"
                    >
                        <div className="h-10 w-10 bg-white border border-[#d0d3d9] rounded-[8px] flex items-center justify-center shrink-0">
                            <FileText className="h-5 w-5 text-black"/>
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-black">View Evidence File</p>
                            <p className="text-xs text-gray-500 truncate">{activity.evidence?.originalName || "Evidence file"}</p>
                        </div>
                        <ExternalLink className="h-4 w-4 text-gray-500 shrink-0"/>
                    </a>
                </div>

                {/* Status/Points/Notes Info */}
                {(activity.awardedPoints !== undefined || activity.calculatedPoints !== undefined || activity.verificationNote || activity.status === 'REJECTED') && (
                    <div className={`rounded-xl p-5 border ${
                        activity.status === 'REJECTED' ? 'bg-red-50 border-red-200' :
                        activity.status === 'VERIFIED' ? 'bg-emerald-50 border-emerald-200' :
                        'bg-white border-[#d0d3d9]'
                    }`}>
                        <h2 className={`font-bold text-sm mb-3 flex items-center gap-2 ${
                            activity.status === 'REJECTED' ? 'text-red-700' :
                            activity.status === 'VERIFIED' ? 'text-emerald-700' :
                            'text-gray-700'
                        }`}>
                            {activity.status === 'REJECTED' ? <AlertCircle className="h-4 w-4" /> : <Award className="h-4 w-4" />}
                            {activity.status === 'REJECTED' ? 'Rejection Details' : 'Verification Details'}
                        </h2>
                        
                        {(activity.calculatedPoints !== undefined || activity.awardedPoints !== undefined) && activity.status !== 'REJECTED' && (
                            <div className="flex gap-4 mb-4">
                                <div>
                                    <span className="text-[10px] uppercase font-bold text-gray-500 block mb-0.5">Points Awarded</span>
                                    <span className="text-2xl font-black text-gray-900">{activity.awardedPoints ?? activity.calculatedPoints ?? 0}</span>
                                </div>
                            </div>
                        )}

                        {activity.verificationNote && (
                            <div>
                                <span className={`text-[10px] uppercase font-bold block mb-1 ${
                                    activity.status === 'REJECTED' ? 'text-red-500' : 'text-gray-500'
                                }`}>
                                    Teacher Note
                                </span>
                                <p className={`text-sm p-3 rounded-xl bg-white/50 border font-medium ${
                                    activity.status === 'REJECTED' ? 'text-red-800 border-red-100' : 'text-gray-700 border-white'
                                }`}>
                                    {activity.verificationNote}
                                </p>
                            </div>
                        )}
                    </div>
                )}

                {error && (
                    <div className="bg-red-50 border border-red-100 rounded-2xl p-4 flex items-center gap-3 text-red-700">
                        <AlertCircle className="h-5 w-5 shrink-0"/>
                        <span className="text-sm font-medium">{error}</span>
                    </div>
                )}
            </div>

            {showDelete && (
                <DeleteModal
                    activityName={activity.activityName}
                    onConfirm={handleDelete}
                    onCancel={() => setShowDelete(false)}
                    loading={deleting}
                />
            )}
        </StudentLayout>
    );
};

export default ActivityDetail;
