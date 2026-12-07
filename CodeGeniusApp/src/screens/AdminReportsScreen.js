import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    RefreshControl,
    ActivityIndicator,
    Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { adminAPI } from '../services/api';

const FILTERS = [
    { key: 'all', label: 'All' },
    { key: 'pending', label: 'Pending' },
    { key: 'in_progress', label: 'In Progress' },
    { key: 'resolved', label: 'Resolved' },
];

const TYPE_COLORS = {
    bug: '#ef4444',
    feature: '#3b82f6',
    problem_issue: '#f59e0b',
    other: '#6b7280',
};

const STATUS_STYLES = {
    pending:     { bg: '#fef3c7', color: '#92400e' },
    in_progress: { bg: '#dbeafe', color: '#1e40af' },
    resolved:    { bg: '#d1fae5', color: '#065f46' },
    closed:      { bg: '#e5e7eb', color: '#374151' },
};

const AdminReportsScreen = ({ navigation }) => {
    const { theme } = useTheme();
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [filter, setFilter] = useState('all');
    const [loadError, setLoadError] = useState('');

    const fetchReports = useCallback(async () => {
        setLoadError('');
        try {
            const res = await adminAPI.getReports(filter);
            if (!Array.isArray(res.data?.reports)) {
                throw new Error('Invalid reports response');
            }
            setReports(res.data.reports);
        } catch (error) {
            console.error('Failed to fetch reports:', error);
            setReports([]);
            setLoadError('Reports could not be loaded. Pull down to retry.');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [filter]);

    useEffect(() => {
        setLoading(true);
        fetchReports();
    }, [fetchReports]);

    const onRefresh = () => {
        setRefreshing(true);
        fetchReports();
    };

    const updateStatus = async (reportId, newStatus) => {
        try {
            await adminAPI.updateReport(reportId, newStatus);
            fetchReports();
        } catch (error) {
            console.error('Failed to update report:', error);
            Alert.alert('Error', 'Failed to update report status.');
        }
    };

    const deleteReport = (reportId) => {
        Alert.alert(
            'Delete Report',
            'Are you sure you want to delete this report?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await adminAPI.deleteReport(reportId);
                            fetchReports();
                        } catch (error) {
                            console.error('Failed to delete report:', error);
                            Alert.alert('Error', 'Failed to delete report.');
                        }
                    },
                },
            ]
        );
    };

    const pendingCount = reports.filter(r => r.status === 'pending').length;

    const getTypeColor = (type) => TYPE_COLORS[type] || '#6b7280';
    const getStatusStyle = (status) => STATUS_STYLES[status] || STATUS_STYLES.closed;

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Text style={styles.backBtnText}>← Back</Text>
                </TouchableOpacity>
                <View>
                    <Text style={[styles.title, { color: theme.text }]}>📋 User Reports</Text>
                    <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
                        Manage bug reports and feature requests
                    </Text>
                </View>
            </View>

            {/* Filter Tabs */}
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.filterRow}
                contentContainerStyle={styles.filterContent}
            >
                {FILTERS.map(f => (
                    <TouchableOpacity
                        key={f.key}
                        onPress={() => setFilter(f.key)}
                        style={[
                            styles.filterTab,
                            filter === f.key && styles.filterTabActive,
                        ]}
                    >
                        <Text
                            style={[
                                styles.filterTabText,
                                filter === f.key && styles.filterTabTextActive,
                            ]}
                        >
                            {f.label}
                        </Text>
                        {f.key === 'pending' && pendingCount > 0 && (
                            <View style={styles.badge}>
                                <Text style={styles.badgeText}>{pendingCount}</Text>
                            </View>
                        )}
                    </TouchableOpacity>
                ))}
            </ScrollView>

            {/* Content */}
            {loading ? (
                <View style={styles.center}>
                    <ActivityIndicator size="large" color="#6366f1" />
                    <Text style={[styles.loadingText, { color: theme.textSecondary }]}>Loading reports...</Text>
                </View>
            ) : (
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#6366f1" />
                    }
                    contentContainerStyle={styles.listContent}
                >
                    {reports.length === 0 ? (
                        <View style={[styles.emptyCard, { backgroundColor: theme.backgroundCard }]}>
                            <Text style={styles.emptyIcon}>{loadError ? '⚠️' : '📭'}</Text>
                            <Text style={[styles.emptyTitle, { color: theme.text }]}>
                                {loadError ? 'Unable to load reports' : 'No reports found'}
                            </Text>
                            <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
                                {loadError || 'Reports from users will appear here.'}
                            </Text>
                        </View>
                    ) : (
                        reports.map((report) => {
                            const statusStyle = getStatusStyle(report.status);
                            const typeColor = getTypeColor(report.reportType);
                            return (
                                <View
                                    key={report.id}
                                    style={[
                                        styles.reportCard,
                                        {
                                            backgroundColor: theme.backgroundCard,
                                            borderLeftColor: typeColor,
                                        },
                                    ]}
                                >
                                    {/* Card Header */}
                                    <View style={styles.cardHeader}>
                                        <View style={styles.cardHeaderLeft}>
                                            <View style={[styles.typeBadge, { backgroundColor: typeColor }]}>
                                                <Text style={styles.typeBadgeText}>
                                                    {report.reportType?.replace('_', ' ')}
                                                </Text>
                                            </View>
                                            <Text
                                                style={[styles.reportTitle, { color: theme.text }]}
                                                numberOfLines={1}
                                            >
                                                {report.title}
                                            </Text>
                                        </View>
                                        <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
                                            <Text style={[styles.statusBadgeText, { color: statusStyle.color }]}>
                                                {report.status?.replace('_', ' ')}
                                            </Text>
                                        </View>
                                    </View>

                                    {/* Description */}
                                    <Text style={[styles.description, { color: theme.textSecondary }]}>
                                        {report.description}
                                    </Text>

                                    {/* Footer */}
                                    <View style={styles.cardFooter}>
                                        <Text style={[styles.meta, { color: theme.textMuted || theme.textSecondary }]}>
                                            By <Text style={{ fontWeight: '600' }}>{report.userName}</Text>
                                            {' • '}
                                            {new Date(report.createdAt).toLocaleDateString()}
                                        </Text>

                                        <View style={styles.actionBtns}>
                                            {report.status === 'pending' && (
                                                <>
                                                    <TouchableOpacity
                                                        onPress={() => updateStatus(report.id, 'in_progress')}
                                                        style={[styles.actionBtn, { backgroundColor: '#3b82f6' }]}
                                                    >
                                                        <Text style={styles.actionBtnText}>🔄 In Progress</Text>
                                                    </TouchableOpacity>
                                                    <TouchableOpacity
                                                        onPress={() => updateStatus(report.id, 'resolved')}
                                                        style={[styles.actionBtn, { backgroundColor: '#10b981' }]}
                                                    >
                                                        <Text style={styles.actionBtnText}>✓ Resolve</Text>
                                                    </TouchableOpacity>
                                                </>
                                            )}
                                            {report.status === 'in_progress' && (
                                                <TouchableOpacity
                                                    onPress={() => updateStatus(report.id, 'resolved')}
                                                    style={[styles.actionBtn, { backgroundColor: '#10b981' }]}
                                                >
                                                    <Text style={styles.actionBtnText}>✓ Mark Resolved</Text>
                                                </TouchableOpacity>
                                            )}
                                            <TouchableOpacity
                                                onPress={() => deleteReport(report.id)}
                                                style={[styles.actionBtn, { backgroundColor: '#dc2626' }]}
                                            >
                                                <Text style={styles.actionBtnText}>🗑️</Text>
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                </View>
                            );
                        })
                    )}
                    <View style={{ height: 24 }} />
                </ScrollView>
            )}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 12 },
    backBtn: { marginBottom: 8 },
    backBtnText: { color: '#6366f1', fontSize: 14, fontWeight: '600' },
    title: { fontSize: 22, fontWeight: 'bold' },
    subtitle: { fontSize: 13, marginTop: 4 },

    filterRow: { maxHeight: 52, marginBottom: 4 },
    filterContent: { paddingHorizontal: 16, gap: 8, alignItems: 'center' },
    filterTab: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#1e293b',
        borderWidth: 1,
        borderColor: '#334155',
    },
    filterTabActive: { backgroundColor: '#6366f1', borderColor: '#6366f1' },
    filterTabText: { fontSize: 13, fontWeight: '500', color: '#94a3b8' },
    filterTabTextActive: { color: '#f8fafc' },
    badge: {
        marginLeft: 6,
        backgroundColor: '#ef4444',
        borderRadius: 10,
        minWidth: 20,
        paddingHorizontal: 5,
        alignItems: 'center',
    },
    badgeText: { color: '#fff', fontSize: 11, fontWeight: '700' },

    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    loadingText: { fontSize: 14, marginTop: 12 },

    listContent: { paddingHorizontal: 16, paddingTop: 12 },

    emptyCard: {
        borderRadius: 16,
        padding: 48,
        alignItems: 'center',
        marginTop: 20,
    },
    emptyIcon: { fontSize: 48, marginBottom: 12 },
    emptyTitle: { fontSize: 18, fontWeight: '600', marginBottom: 4 },
    emptySubtitle: { fontSize: 13, textAlign: 'center' },

    reportCard: {
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        borderLeftWidth: 4,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 8,
        gap: 8,
    },
    cardHeaderLeft: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: 8, flexWrap: 'wrap' },
    typeBadge: { borderRadius: 4, paddingHorizontal: 8, paddingVertical: 3 },
    typeBadgeText: { color: '#fff', fontSize: 11, fontWeight: '600', textTransform: 'capitalize' },
    reportTitle: { fontSize: 14, fontWeight: '600', flex: 1 },
    statusBadge: { borderRadius: 4, paddingHorizontal: 8, paddingVertical: 3 },
    statusBadgeText: { fontSize: 11, fontWeight: '600', textTransform: 'capitalize' },

    description: { fontSize: 13, lineHeight: 20, marginBottom: 12 },

    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 8,
    },
    meta: { fontSize: 12 },
    actionBtns: { flexDirection: 'row', gap: 6 },
    actionBtn: { borderRadius: 6, paddingHorizontal: 10, paddingVertical: 6 },
    actionBtnText: { color: '#fff', fontSize: 12, fontWeight: '600' },
});

export default AdminReportsScreen;
