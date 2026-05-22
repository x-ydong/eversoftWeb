<template>
	<div class="app-container">
		<span v-show="state === 'SAVED'">
			<el-button @click="()=>this.$layer.close(layerid)">取 消</el-button>
			<el-button type="primary" @click="ChooseConfirm">确 定</el-button>
			<el-button size="small" type="warning" @click="columnConfig">编辑栏</el-button>
		</span>
		<div class="dynamicForm" v-show="state === 'SAVED'">
			<AdvancedForm ref='multipleTable' :configuration="tableConfiguration" :tableData="tableData"
				@queryTableData="getTableData" @selection_change="selectionChange" @row_change="handleTableRowChange"
				:hidePage="true" @tableBtnClick="upTableBtnClick" :tableHeight="300" minHeight="300"
				@select="handleSelect">
				<!-- 选择checkbox根据需要添加 -->
				<!-- 	<template slot="selection">
					<el-table-column type="selection" width="55" />
				</template> -->
			</AdvancedForm>
		</div>

		<!-- 已选择列表 -->
		<div class="dynamicForm">
			<!--  -->
			<AdvancedForm :configuration="tableConfigDown" :tableData="tableConfigDownTable" :tableHeight="300"
				minHeight="300" :hidePage="true" @tableBtnClick="handleTableBtnClick">
			</AdvancedForm>
		</div>

	</div>
</template>

<script>
	import AdvancedForm from "@/components/AdvancedForm"
	import {
		findConfig,
		getSelectData
	} from "@/utils/configuration.js"
	import * as receiveApi from "@/api/bill/receive"
	import bus from "@/utils/bus"
	import ColumnConfig from "@/components/ColumnConfig";
	import {
		defaultWindowSize,
		iframeLocation
	} from "@/utils/index.js";
	import {deleteOffset} from '@/api/bill/receive'
	export default {
		name: "BillReceiptCoverDud",
		components: {
			AdvancedForm,
		},
		props: {
			//本弹窗的id
			layerid: {
				type: String,
				default: "",
			},
			customerId: {
				type: String,
				default: "",
			},
			// 已选
			paymentOffsetRecordDtoList: {
				type: Object
			},
			state: {
				type: String,
				default: 'SAVED'
			}
		},
		data() {
			return {
				formData: {},
				tableConfiguration: [],
				tableConfigDown: [],
				emptyColumn: {
					visible: true,
				},
				tableConfigDownTable: {
					content: []
				},
				tableData: {
					content: [],
				},
				pager: {
					current: 1,
					size: 100,
				},
				tableOperateUp: {
					label: "操作",
					fieldName: "",
					inputType: "operate",
					width: 80,
					visible: true,
					buttonData: [{
						type: "text",
						icon: "el-icon-circle-plus-outline",
						handleType: "edit",
						text: "添加",
					}],
				},
				tableOperate: {
					label: "操作",
					fieldName: "",
					inputType: "operate",
					width: 80,
					visible: true,
					buttonData: [{
						type: "text",
						icon: "el-icon-delete",
						handleType: "delete",
						text: "删除",
					}],
				},
				that: this,
				configurationArr: [],
				buttonData: [],
				selectData: [],
				tableInputField: {},
			}
		},
		created() {
			this.hanleLayoutData()
		},
		destroyed() {},
		mounted() {
			const copy = JSON.parse(JSON.stringify(this.paymentOffsetRecordDtoList))
			this.tableConfigDownTable.content = copy.content
		},
		methods: {
			upTableBtnClick(row, handleType, index) {
				if (handleType == 'edit') {
					console.log(row, handleType, index)
					if (!row.offset) {
						this.$message.warning('请填写本次冲抵')
						return
					}
					// let row.offsetList > row.preReceiveResidue
					const offsetList = this.tableConfigDownTable.content.filter(item=>item.preReceiveDetailsId == row.preReceiveDetailsId)
					let offset = Number(row.offset)
					offsetList.forEach(item=>{
						offset += Number(item.amount)
					})
					
					if(offset > row.preReceiveResidue){
						this.$message.warning(`${row.code}已选择的本次冲抵总和大于剩余`)
						return
					}
					let rowCopy = {
						...row,
						isNew: true
					}
					this.$set(rowCopy, 'amount', row.offset)
					this.tableConfigDownTable.content.push(rowCopy)
				}
			},
			async handleTableBtnClick(val, val2, index) {
				if (this.state !== 'SAVED') {
					return
				}
				this.$confirm('是否删除', '提示', {
					confirmButtonText: '确定',
					cancelButtonText: '取消',
					type: 'warning'
				}).then(async () => {
					try {
						if (val.id && !val.isNew) {
							const res = await deleteOffset(val.id);
							if (res.success) {
								this.$message.success("删除成功！");
								// this.paymentOffsetRecordDeleteList.push(val.id)
							}
						}
						this.tableConfigDownTable.content.splice(index, 1);
					} catch (error) {
						console.log(error);
					}
				}).catch(() => {
					this.$message({
						type: 'info',
						message: '已取消删除'
					});
				});
			},
			columnConfig() {
				this.$layer.iframe({
					content: {
						content: ColumnConfig,
						parent: this,
						data: {
							formData: this.configurationArr,
						},
					},
					area: ["900px", "650px"],
					title: "栏目设置",
					shade: true,
					shadeClose: false,
					offset: iframeLocation(900, 650),
					maxmin: true, //开启最大化最小化
					minBtnOnly: true, //默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
				});
			},
			// 合并补全默认的表格表单对象key
			tableMergeParams(item) {
				return Object.assign({}, this.tableInputField, item)
			},
			/**
			 * selectionChange
			 */
			selectionChange(val) {
				this.selectData = val
			},
			/**
			 * doSearch（点击表单搜索按钮）
			 */
			doSearch(valid, formData) {
				this.formData = formData
				this.pager.current = 1
				this.getTableData(this.pager)
			},
			/**
			 * doReset（重置表单）
			 */
			doReset() {
				this.pager.current = 1
				this.getTableData(this.pager)
			},
			/**
			 * tableBtnClick（点击table操作按钮）
			 */
			tableBtnClick(row, handleType) {},
			/**
			 * 获取table数据
			 */
			getTableData(pager) {
				let params = Object.assign({}, pager, this.formData, {
					id: this.customerId,
				})
				receiveApi
					.getPreReceiveVo(params)
					.then((res) => {
						if (res.success) {
							this.tableData.content = []
							res.data.content.forEach((item) => {
								const item2 = this.tableMergeParams(item)
								this.tableData.content.push(item2)
							})
						}
					})
					.catch(() => {})
			},
			/**
			 * 自定义布局数据处理
			 */
			hanleLayoutData() {
				// 获取查询表格配置数据
				let tableConfig = findConfig("609")
				let tableConfigDown = findConfig("1122");
				//处理后数据(select数据+操作项添加)
				let tableConfigCopy = JSON.parse(JSON.stringify(tableConfig))
				let tableConfigDownCopy = JSON.parse(JSON.stringify(tableConfigDown));
				tableConfigCopy.layoutDetailsDtos.push(this.emptyColumn)
				tableConfigCopy.layoutDetailsDtos.push(this.tableOperateUp)
				this.tableConfiguration = tableConfigCopy.layoutDetailsDtos


				tableConfigDownCopy.layoutDetailsDtos.push(this.emptyColumn);
			
				if (this.state == 'SAVED') {
				tableConfigDownCopy.layoutDetailsDtos.push(this.tableOperate);
				}
				
				this.tableConfigDown = tableConfigDownCopy.layoutDetailsDtos;

				this.configurationArr = [
					tableConfig, tableConfigDown
				]
				this.initTableInputParams(this.tableConfiguration)
				this.getTableData(this.pager)
			},
			initTableInputParams(configuration) {
				configuration.forEach((item) => {
					if (item["inputType"] != "operate" && item["inputType"] != "text") {
						this.tableInputField[item.fieldName] = ""
					}
				})
			},
			/**
			 * 选择确定
			 */
			ChooseConfirm() {
				if (this.state !== 'SAVED') {
					return
				}
				bus.$emit("selectReceiptCoverDudData", this.tableConfigDownTable.content);
				this.$layer.close(this.layerid);
			},
			handleTableRowChange(row, fieldName, index, tableData) {
				const reg = /^\d+(?=\.{0,1}\d+$|$)/;
				console.log(row, row.preReceiveResidue);
				if (!reg.test(row.offset)) {
					row.offset = 0;
				}
				if (row.offset > row.preReceiveResidue) {
					row.offset = row.preReceiveResidue;
				}
			},
		},
	}
</script>
<style lang="scss" scoped>
	.buttons {
		display: flex;
		justify-content: flex-start;
	}

	.dialog-footer {
		float: right;
	}
</style>
