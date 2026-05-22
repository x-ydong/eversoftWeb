<template>
	<div class="app-container">
		<div v-show="state === 'SAVED'">
			<el-button size="small" @click="() => this.$layer.close(layerid)">取 消</el-button>
			<el-button size="small" type="primary" @click="ChooseConfirm">确 定</el-button>
			<el-button size="small" type="warning" @click="columnConfig">编辑栏</el-button>
		</div>
		<div class="dynamicForm" v-show="state === 'SAVED'">
			<AdvancedForm ref="multipleTable" :formName="'multipleTable'" :configuration="tableConfiguration"
				:tableData="tableData" @queryTableData="getTableData" @row_change="handleTableRowChange"
				:tableHeight="300" minHeight="300" @tableBtnClick="upTableBtnClick" :hidePage="true">
				<!-- 选择checkbox根据需要添加 -->
				<!-- <template slot="selection" > -->
				<!-- <el-table-column type="selection" width="55" :reserve-selection="true"/> -->
				<!-- </template> -->
			</AdvancedForm>
		</div>
		<!-- 已选择列表 -->
		<div class="dynamicForm">
			<AdvancedForm :configuration="tableConfigDown" :tableData="tableConfigDownTable" :tableHeight="300"
				minHeight="300" :hidePage="true" @tableBtnClick="handleTableBtnClick">
			</AdvancedForm>
		</div>
	</div>
</template>

<script>
	import ColumnConfig from "@/components/ColumnConfig";
	import AdvancedForm from "@/components/AdvancedForm";
	import {
		findConfig,
		getSelectData
	} from "@/utils/configuration.js";
	import * as paymentApi from "@/api/bill/payment";
	import bus from "@/utils/bus";
	import {
		defaultWindowSize,
		iframeLocation
	} from "@/utils/index.js";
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
			contactId: {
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
				tableConfigDownTable: {
					content: []
				},
				paymentOffsetRecordDeleteList: [],
				tableData: {
					content: [],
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
				pager: {
					current: 1,
					size: 100,
				},
				that: this,
				configurationArr: [],
				buttonData: [],
				selectData: [],
				tableInputField: {},
				emptyColumn: {
					visible: true,
				},
			};
		},
		created() {
			this.hanleLayoutData();
		},
		destroyed() {},
		mounted() {
			const copy = JSON.parse(JSON.stringify(this.paymentOffsetRecordDtoList))
			this.tableConfigDownTable.content = copy.content

		},
		methods: {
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
			async handleTableBtnClick(val, val2, index) {
				if (this.state !== 'SAVED') {
					return
				}
				console.log(val, val2, index);
				try {
					if (val.id) {
						const res = await paymentApi.deleteOffset(val.id);
						if (res.success) {
							this.$message.success("删除成功！");
							this.paymentOffsetRecordDeleteList.push(val.id)
						}
					}
					this.tableConfigDownTable.content.splice(index, 1);
				} catch (error) {
					console.log(error);
				}
			},
			// 合并补全默认的表格表单对象key
			tableMergeParams(item) {
				return Object.assign({}, this.tableInputField, item);
			},
			upTableBtnClick(row, handleType, index) {
				if (handleType == 'edit') {
					console.log(row, handleType, index)
					if (!row.offset) {
						this.$message.warning('请填写本次冲抵')
						return
					}	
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
						...row
					}
					this.$set(rowCopy, 'amount', row.offset)
					this.tableConfigDownTable.content.push(rowCopy)
				}
			},
			/**
			 * doSearch（点击表单搜索按钮）
			 */
			doSearch(valid, formData) {
				this.formData = formData;
				this.pager.current = 1;
				this.getTableData(this.pager);
			},
			/**
			 * doReset（重置表单）
			 */
			doReset() {
				this.pager.current = 1;
				this.getTableData(this.pager);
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
					id: this.contactId,
				});
				paymentApi
					.getPrePaymentVo(params)
					.then((res) => {
						if (res.success) {
							this.tableData.content = [];
							res.data.content.forEach((item) => {
								const item2 = this.tableMergeParams(item);
								this.tableData.content.push(item2);
							});
						}
					})
					.catch(() => {});
			},
			/**
			 * 自定义布局数据处理
			 */
			hanleLayoutData() {
				// 获取查询表格配置数据
				let tableConfig = findConfig("217");
				let tableConfigDown = findConfig("1121");
				//处理后数据(select数据+操作项添加)
				let tableConfigCopy = JSON.parse(JSON.stringify(tableConfig));
				let tableConfigDownCopy = JSON.parse(JSON.stringify(tableConfigDown));
				tableConfigCopy.layoutDetailsDtos.push(this.emptyColumn);
				tableConfigCopy.layoutDetailsDtos.push(this.tableOperateUp);
				this.tableConfiguration = tableConfigCopy.layoutDetailsDtos;

				tableConfigDownCopy.layoutDetailsDtos.push(this.emptyColumn);
				
				if (this.state == 'SAVED') {
					tableConfigDownCopy.layoutDetailsDtos.push(this.tableOperate);
				}

				this.tableConfigDown = tableConfigDownCopy.layoutDetailsDtos;
				this.initTableInputParams(this.tableConfiguration);
				this.getTableData(this.pager);

				this.configurationArr = [
					tableConfig, tableConfigDown
				];
			},
			initTableInputParams(configuration) {
				configuration.forEach((item) => {
					if (item["inputType"] != "operate" && item["inputType"] != "text") {
						this.tableInputField[item.fieldName] = "";
					}
				});
			},
			/**
			 * 选择确定
			 */
			ChooseConfirm() {
				if (this.state !== 'SAVED') {
					return
				}
				//判断是否选中
				// let tempSelectData = [];
				// if (this.tableConfigDownTable.content && this.tableConfigDownTable.content.length > 0) {
				// 	this.tableConfigDownTable.content.forEach((item) => {
				// 		console.log(item);
				// 		if (item.offset && item.offset > 0) {
				// 			tempSelectData.push(item);
				// 			return;
				// 		}
				// 	});
				// }
				bus.$emit("selectReceiptCoverDudData", this.tableConfigDownTable.content, this
					.paymentOffsetRecordDeleteList);
				this.$layer.close(this.layerid);
			},
			handleTableRowChange(row, fieldName, index, tableData) {
				const reg = /^\d+(?=\.{0,1}\d+$|$)/;
				console.log(row, reg.test(row.offset));
				if (!reg.test(row.offset)) {
					row.offset = 0;
				}
				if (row.offset > row.prePaymentResidue) {
					row.offset = row.prePaymentResidue;
				}
			},
		},
	};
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
